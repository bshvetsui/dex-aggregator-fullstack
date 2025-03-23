import { Injectable, Logger } from '@nestjs/common';
import { DexAggregatorService } from '../dex/dex-aggregator.service';

export interface SimulationResult {
  success: boolean;
  expectedOutput: string;
  gasUsed: number;
  gasCost: string;
  priceImpact: number;
  warnings: string[];
  errors: string[];
  route: {
    path: string[];
    dexes: string[];
  };
  timestamp: Date;
}

export interface SimulateSwapDto {
  fromToken: string;
  toToken: string;
  amount: string;
  chainId: number;
  userAddress: string;
  slippage?: number;
  deadline?: number;
}

@Injectable()
export class SimulationService {
  private readonly logger = new Logger(SimulationService.name);

  constructor(private readonly dexAggregator: DexAggregatorService) {}

  async simulateSwap(dto: SimulateSwapDto): Promise<SimulationResult> {
    const warnings: string[] = [];
    const errors: string[] = [];
    let success = true;

    try {
      // Get best quote
      const quote = await this.dexAggregator.getBestQuote({
        fromToken: dto.fromToken,
        toToken: dto.toToken,
        amount: dto.amount,
        chainId: dto.chainId,
      });

      if (!quote) {
        errors.push('No quote available for this swap');
        success = false;

        return {
          success: false,
          expectedOutput: '0',
          gasUsed: 0,
          gasCost: '0',
          priceImpact: 0,
          warnings,
          errors,
          route: { path: [], dexes: [] },
          timestamp: new Date(),
        };
      }

      // Calculate price impact
      const amountIn = BigInt(dto.amount);
      const amountOut = BigInt(quote.toAmount);
      const priceImpact = this.calculatePriceImpact(amountIn, amountOut);

      // Check for warnings
      if (priceImpact > 5) {
        warnings.push(`High price impact: ${priceImpact.toFixed(2)}%`);
      }

      if (priceImpact > 15) {
        warnings.push('CRITICAL: Extremely high price impact may result in significant losses');
      }

      // Estimate gas
      const gasUsed = quote.gas || 200000;
      const gasPrice = 50; // 50 gwei default
      const gasCost = ((gasUsed * gasPrice) / 1e9).toFixed(6);

      // Check slippage
      const slippage = dto.slippage || 0.5;
      const minOutput = (amountOut * BigInt(Math.floor((100 - slippage) * 100))) / BigInt(10000);

      if (amountOut < minOutput) {
        warnings.push('Output is below minimum amount after slippage');
      }

      // Simulate balance checks
      const balanceWarnings = await this.checkBalances(
        dto.userAddress,
        dto.fromToken,
        dto.amount,
        dto.chainId,
      );
      warnings.push(...balanceWarnings);

      // Check for token approval
      const approvalWarnings = await this.checkApprovals(
        dto.userAddress,
        dto.fromToken,
        dto.amount,
        dto.chainId,
      );
      warnings.push(...approvalWarnings);

      return {
        success,
        expectedOutput: quote.toAmount,
        gasUsed,
        gasCost,
        priceImpact,
        warnings,
        errors,
        route: {
          path: [dto.fromToken, dto.toToken],
          dexes: [quote.dex],
        },
        timestamp: new Date(),
      };
    } catch (error) {
      this.logger.error(`Simulation error: ${error.message}`);
      errors.push(`Simulation failed: ${error.message}`);

      return {
        success: false,
        expectedOutput: '0',
        gasUsed: 0,
        gasCost: '0',
        priceImpact: 0,
        warnings,
        errors,
        route: { path: [], dexes: [] },
        timestamp: new Date(),
      };
    }
  }

  async simulateBatchSwap(
    swaps: SimulateSwapDto[],
  ): Promise<SimulationResult[]> {
    return Promise.all(swaps.map((swap) => this.simulateSwap(swap)));
  }

  private calculatePriceImpact(amountIn: bigint, amountOut: bigint): number {
    // Simplified price impact calculation
    // In production, this would use pool reserves and actual AMM formulas
    const expectedOut = amountIn; // Assuming 1:1 for simplification
    const impact = Number((expectedOut - amountOut) * BigInt(10000) / expectedOut) / 100;
    return Math.abs(impact);
  }

  private async checkBalances(
    userAddress: string,
    tokenAddress: string,
    amount: string,
    chainId: number,
  ): Promise<string[]> {
    const warnings: string[] = [];

    // Mock balance check - in production, query actual blockchain
    // For now, just add informational warning
    if (tokenAddress !== '0x0000000000000000000000000000000000000000') {
      warnings.push('Ensure you have sufficient token balance');
    }

    return warnings;
  }

  private async checkApprovals(
    userAddress: string,
    tokenAddress: string,
    amount: string,
    chainId: number,
  ): Promise<string[]> {
    const warnings: string[] = [];

    // Mock approval check - in production, query actual allowances
    if (tokenAddress !== '0x0000000000000000000000000000000000000000') {
      warnings.push('Token approval may be required before swap');
    }

    return warnings;
  }

  async estimateGasCost(
    fromToken: string,
    toToken: string,
    chainId: number,
  ): Promise<{
    gasUnits: number;
    gasPriceGwei: number;
    totalCostEth: string;
    totalCostUsd: string;
  }> {
    // Estimate based on swap type
    let gasUnits = 150000; // Base swap

    // Multi-hop adds gas
    gasUnits += 50000;

    const gasPriceGwei = 50; // Mock gas price
    const totalCostEth = ((gasUnits * gasPriceGwei) / 1e9).toFixed(6);

    // Mock ETH price at $3000
    const ethPriceUsd = 3000;
    const totalCostUsd = (parseFloat(totalCostEth) * ethPriceUsd).toFixed(2);

    return {
      gasUnits,
      gasPriceGwei,
      totalCostEth,
      totalCostUsd,
    };
  }
}
