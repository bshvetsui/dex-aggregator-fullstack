import { Controller, Post, Body, Get, Query } from '@nestjs/common';
import { RoutingOptimizerService } from './routing-optimizer.service';
import { OptimizationParams, Route, SplitRoute } from './types';

export class OptimizeRouteDto {
  fromToken: string;
  toToken: string;
  amount: string;
  chainId: number;
  maxHops?: number;
  maxSplits?: number;
  slippageTolerance?: number;
  gasPrice?: string;
  prioritizeGas?: boolean;
}

@Controller('routing')
export class RoutingController {
  constructor(
    private readonly routingOptimizer: RoutingOptimizerService,
  ) {}

  @Post('optimize')
  async optimizeRoute(@Body() dto: OptimizeRouteDto): Promise<Route | null> {
    const params: OptimizationParams = {
      fromToken: dto.fromToken,
      toToken: dto.toToken,
      amount: dto.amount,
      chainId: dto.chainId,
      maxHops: dto.maxHops || 3,
      maxSplits: dto.maxSplits || 3,
      slippageTolerance: dto.slippageTolerance || 0.5,
      gasPrice: dto.gasPrice,
      prioritizeGas: dto.prioritizeGas || false,
    };

    return this.routingOptimizer.findOptimalRoute(params);
  }

  @Post('optimize/split')
  async optimizeSplitRoute(
    @Body() dto: OptimizeRouteDto,
  ): Promise<SplitRoute | null> {
    const params: OptimizationParams = {
      fromToken: dto.fromToken,
      toToken: dto.toToken,
      amount: dto.amount,
      chainId: dto.chainId,
      maxHops: dto.maxHops || 3,
      maxSplits: dto.maxSplits || 3,
      slippageTolerance: dto.slippageTolerance || 0.5,
      gasPrice: dto.gasPrice,
      prioritizeGas: dto.prioritizeGas || false,
    };

    return this.routingOptimizer.findOptimalSplitRoute(params);
  }

  @Post('compare')
  async compareRoutes(@Body() dto: OptimizeRouteDto): Promise<{
    singleRoute: Route | null;
    splitRoute: SplitRoute | null;
    recommendation: 'single' | 'split' | null;
  }> {
    const params: OptimizationParams = {
      fromToken: dto.fromToken,
      toToken: dto.toToken,
      amount: dto.amount,
      chainId: dto.chainId,
      maxHops: dto.maxHops || 3,
      maxSplits: dto.maxSplits || 3,
      slippageTolerance: dto.slippageTolerance || 0.5,
      gasPrice: dto.gasPrice,
      prioritizeGas: dto.prioritizeGas || false,
    };

    return this.routingOptimizer.compareRoutes(params);
  }
}
