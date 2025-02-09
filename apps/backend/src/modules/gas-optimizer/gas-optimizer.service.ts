import { Injectable, Logger } from '@nestjs/common';
import { Cron, CronExpression } from '@nestjs/schedule';

interface GasPrice {
  slow: string;
  standard: string;
  fast: string;
  instant: string;
  timestamp: Date;
}

@Injectable()
export class GasOptimizerService {
  private readonly logger = new Logger(GasOptimizerService.name);
  private gasPrices: Map<number, GasPrice> = new Map();

  /**
   * Update gas prices every minute
   */
  @Cron(CronExpression.EVERY_MINUTE)
  async updateGasPrices() {
    // Main chains to track
    const chains = [1, 42161, 137, 10, 8453];

    for (const chainId of chains) {
      try {
        const prices = await this.fetchGasPrices(chainId);
        this.gasPrices.set(chainId, prices);
      } catch (error) {
        this.logger.error(
          `Failed to fetch gas prices for chain ${chainId}: ${error.message}`,
        );
      }
    }
  }

  async fetchGasPrices(chainId: number): Promise<GasPrice> {
    // TODO: Integrate with real gas price APIs (Etherscan, Blocknative, etc.)
    // For now, return mock data

    const baseGas = this.getBaseGasForChain(chainId);

    return {
      slow: (baseGas * 0.8).toString(),
      standard: baseGas.toString(),
      fast: (baseGas * 1.2).toString(),
      instant: (baseGas * 1.5).toString(),
      timestamp: new Date(),
    };
  }

  getCurrentGasPrice(chainId: number, speed: 'slow' | 'standard' | 'fast' | 'instant' = 'standard'): string {
    const prices = this.gasPrices.get(chainId);
    if (!prices) {
      return this.getBaseGasForChain(chainId).toString();
    }

    return prices[speed];
  }

  /**
   * Estimates optimal gas price based on transaction urgency
   */
  estimateOptimalGas(chainId: number, urgency: 'low' | 'medium' | 'high'): string {
    const speedMap = {
      low: 'slow',
      medium: 'standard',
      high: 'fast',
    } as const;

    return this.getCurrentGasPrice(chainId, speedMap[urgency]);
  }

  /**
   * Calculates total gas cost for a transaction
   */
  calculateGasCost(gasLimit: string, gasPrice: string): string {
    const limit = BigInt(gasLimit);
    const price = BigInt(gasPrice);
    return (limit * price).toString();
  }

  /**
   * Recommends best time to execute transaction based on gas prices
   */
  async shouldExecuteNow(chainId: number, maxGasPrice: string): Promise<boolean> {
    const currentPrice = this.getCurrentGasPrice(chainId, 'standard');
    return BigInt(currentPrice) <= BigInt(maxGasPrice);
  }

  /**
   * Gets historical gas price trend
   */
  getGasTrend(chainId: number): 'increasing' | 'decreasing' | 'stable' {
    // TODO: Implement actual trend analysis
    return 'stable';
  }

  private getBaseGasForChain(chainId: number): number {
    // Base gas prices in wei
    const baseGas: Record<number, number> = {
      1: 30000000000, // Ethereum: 30 gwei
      42161: 100000000, // Arbitrum: 0.1 gwei
      137: 50000000000, // Polygon: 50 gwei
      10: 1000000, // Optimism: 0.001 gwei
      8453: 1000000, // Base: 0.001 gwei
    };

    return baseGas[chainId] || 10000000000;
  }
}
