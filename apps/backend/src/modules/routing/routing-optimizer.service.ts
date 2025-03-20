import { Injectable, Logger } from '@nestjs/common';
import { RouteGraphService } from './route-graph.service';
import { DexAggregatorService } from '../dex/dex-aggregator.service';
import {
  OptimizationParams,
  Route,
  RouteHop,
  SplitRoute,
} from './types';

@Injectable()
export class RoutingOptimizerService {
  private readonly logger = new Logger(RoutingOptimizerService.name);

  constructor(
    private readonly graphService: RouteGraphService,
    private readonly dexAggregator: DexAggregatorService,
  ) {}

  async findOptimalRoute(params: OptimizationParams): Promise<Route | null> {
    const maxHops = params.maxHops || 3;

    // Find all possible paths
    const paths = this.graphService.findPaths(
      params.chainId,
      params.fromToken,
      params.toToken,
      maxHops,
    );

    if (paths.length === 0) {
      this.logger.warn(
        `No paths found from ${params.fromToken} to ${params.toToken}`,
      );
      return null;
    }

    this.logger.log(
      `Found ${paths.length} possible paths, evaluating routes...`,
    );

    // Evaluate each path
    const routes = await Promise.all(
      paths.map((path) => this.evaluatePath(path, params)),
    );

    // Filter out null routes and sort by score
    const validRoutes = routes
      .filter((r): r is Route => r !== null)
      .sort((a, b) => b.score - a.score);

    if (validRoutes.length === 0) {
      this.logger.warn('No valid routes found');
      return null;
    }

    this.logger.log(
      `Best route: ${validRoutes[0].hops.length} hops, score: ${validRoutes[0].score.toFixed(4)}`,
    );

    return validRoutes[0];
  }

  async findOptimalSplitRoute(
    params: OptimizationParams,
  ): Promise<SplitRoute | null> {
    const maxSplits = params.maxSplits || 3;

    // First, find single best route
    const bestRoute = await this.findOptimalRoute(params);
    if (!bestRoute) return null;

    // Try to find alternative routes for splitting
    const paths = this.graphService.findPaths(
      params.chainId,
      params.fromToken,
      params.toToken,
      params.maxHops || 3,
    );

    const routes = await Promise.all(
      paths.slice(0, maxSplits).map((path) => this.evaluatePath(path, params)),
    );

    const validRoutes = routes.filter((r): r is Route => r !== null);

    if (validRoutes.length < 2) {
      // Not enough routes for splitting, return single route
      return {
        routes: [
          {
            route: bestRoute,
            percentage: 100,
            amountIn: params.amount,
            amountOut: bestRoute.totalAmountOut,
          },
        ],
        totalAmountIn: params.amount,
        totalAmountOut: bestRoute.totalAmountOut,
        totalGas: bestRoute.totalGas,
        averagePriceImpact: bestRoute.priceImpact,
      };
    }

    // Calculate optimal split percentages
    const splitPercentages = this.calculateOptimalSplit(
      validRoutes,
      params.prioritizeGas || false,
    );

    const amountBigInt = BigInt(params.amount);
    const splitRoutes = validRoutes.map((route, index) => {
      const percentage = splitPercentages[index];
      const amountIn = (amountBigInt * BigInt(percentage)) / BigInt(100);
      const amountOut =
        (BigInt(route.totalAmountOut) * BigInt(percentage)) / BigInt(100);

      return {
        route,
        percentage,
        amountIn: amountIn.toString(),
        amountOut: amountOut.toString(),
      };
    });

    const totalAmountOut = splitRoutes.reduce(
      (sum, sr) => sum + BigInt(sr.amountOut),
      BigInt(0),
    );

    const totalGas = splitRoutes.reduce((sum, sr) => sum + sr.route.totalGas, 0);

    const averagePriceImpact =
      splitRoutes.reduce(
        (sum, sr) => sum + sr.route.priceImpact * sr.percentage,
        0,
      ) / 100;

    return {
      routes: splitRoutes,
      totalAmountIn: params.amount,
      totalAmountOut: totalAmountOut.toString(),
      totalGas,
      averagePriceImpact,
    };
  }

  private async evaluatePath(
    path: string[],
    params: OptimizationParams,
  ): Promise<Route | null> {
    try {
      const hops: RouteHop[] = [];
      let currentAmount = params.amount;
      let totalGas = 0;

      // Simulate each hop
      for (let i = 0; i < path.length - 1; i++) {
        const fromToken = path[i];
        const toToken = path[i + 1];

        // Get quote for this hop
        const quote = await this.dexAggregator.getBestQuote({
          fromToken,
          toToken,
          amount: currentAmount,
          chainId: params.chainId,
        });

        if (!quote) {
          return null;
        }

        const hop: RouteHop = {
          dex: quote.dex,
          fromToken,
          toToken,
          amountIn: currentAmount,
          amountOut: quote.toAmount,
          gasEstimate: quote.gas || 150000,
        };

        hops.push(hop);
        currentAmount = quote.toAmount;
        totalGas += hop.gasEstimate;
      }

      // Calculate price impact (simplified)
      const inputValue = parseFloat(params.amount);
      const outputValue = parseFloat(currentAmount);
      const expectedValue = inputValue; // Assuming 1:1 for simplification
      const priceImpact = ((expectedValue - outputValue) / expectedValue) * 100;

      // Calculate score
      const score = this.calculateRouteScore(
        outputValue,
        totalGas,
        priceImpact,
        params.prioritizeGas || false,
        params.gasPrice ? parseFloat(params.gasPrice) : 50, // 50 gwei default
      );

      return {
        hops,
        totalAmountIn: params.amount,
        totalAmountOut: currentAmount,
        totalGas,
        priceImpact,
        score,
      };
    } catch (error) {
      this.logger.error(`Error evaluating path: ${error.message}`);
      return null;
    }
  }

  private calculateRouteScore(
    outputAmount: number,
    totalGas: number,
    priceImpact: number,
    prioritizeGas: boolean,
    gasPriceGwei: number,
  ): number {
    // Convert gas cost to ETH
    const gasCostEth = (totalGas * gasPriceGwei) / 1e9;

    // Normalize metrics
    const outputScore = outputAmount / 1e18; // Normalize to ETH
    const gasScore = prioritizeGas ? -gasCostEth * 2 : -gasCostEth;
    const impactScore = -Math.abs(priceImpact) * 0.1;

    return outputScore + gasScore + impactScore;
  }

  private calculateOptimalSplit(
    routes: Route[],
    prioritizeGas: boolean,
  ): number[] {
    if (routes.length === 1) return [100];
    if (routes.length === 2) return [50, 50]; // Simple 50/50 split for 2 routes

    // For more than 2 routes, use weighted distribution based on score
    const totalScore = routes.reduce((sum, r) => sum + r.score, 0);

    const percentages = routes.map((route) =>
      Math.max(10, Math.round((route.score / totalScore) * 100)),
    );

    // Normalize to 100%
    const sum = percentages.reduce((a, b) => a + b, 0);
    const normalized = percentages.map((p) => Math.round((p / sum) * 100));

    // Adjust last percentage to ensure exactly 100%
    const diff = 100 - normalized.reduce((a, b) => a + b, 0);
    normalized[normalized.length - 1] += diff;

    return normalized;
  }

  async compareRoutes(params: OptimizationParams): Promise<{
    singleRoute: Route | null;
    splitRoute: SplitRoute | null;
    recommendation: 'single' | 'split' | null;
  }> {
    const [singleRoute, splitRoute] = await Promise.all([
      this.findOptimalRoute(params),
      this.findOptimalSplitRoute(params),
    ]);

    let recommendation: 'single' | 'split' | null = null;

    if (singleRoute && splitRoute) {
      // Compare outputs accounting for gas costs
      const singleOutput = parseFloat(singleRoute.totalAmountOut);
      const splitOutput = parseFloat(splitRoute.totalAmountOut);

      // Account for additional gas in split routes
      const gasDiff = splitRoute.totalGas - singleRoute.totalGas;
      const gasCostEth = (gasDiff * 50) / 1e9; // Assuming 50 gwei

      if (splitOutput - gasCostEth > singleOutput) {
        recommendation = 'split';
      } else {
        recommendation = 'single';
      }
    } else if (singleRoute) {
      recommendation = 'single';
    } else if (splitRoute) {
      recommendation = 'split';
    }

    return { singleRoute, splitRoute, recommendation };
  }
}
