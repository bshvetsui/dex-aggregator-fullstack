import { Injectable, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { FlashbotsRelayService } from './flashbots-relay.service';

export interface FlashbotsBundle {
  signedTransactions: string[];
  targetBlock: number;
}

export interface BundleSimulation {
  success: boolean;
  gasUsed: string;
  effectiveGasPrice: string;
  profit: string;
  error?: string;
}

@Injectable()
export class FlashbotsService {
  private readonly logger = new Logger(FlashbotsService.name);
  private readonly flashbotsRpcUrl: string;

  constructor(
    private readonly configService: ConfigService,
    private readonly relayService: FlashbotsRelayService,
  ) {
    this.flashbotsRpcUrl = this.configService.get<string>(
      'FLASHBOTS_RPC_URL',
      'https://relay.flashbots.net',
    );
  }

  /**
   * Submits a transaction bundle to Flashbots relay for MEV protection
   */
  async submitBundle(bundle: FlashbotsBundle): Promise<{ bundleHash: string }> {
    this.logger.debug(`Submitting bundle for block ${bundle.targetBlock}`);

    try {
      const bundleHash = await this.relayService.sendBundle(
        bundle.signedTransactions,
        bundle.targetBlock,
      );

      this.logger.log(`Bundle submitted successfully: ${bundleHash}`);
      return { bundleHash };
    } catch (error) {
      this.logger.error(`Failed to submit bundle: ${error.message}`);
      throw error;
    }
  }

  /**
   * Simulates a bundle before submission to check profitability and validity
   */
  async simulateBundle(bundle: FlashbotsBundle): Promise<BundleSimulation> {
    this.logger.debug('Simulating bundle execution');

    try {
      const simulation = await this.relayService.simulateBundle(
        bundle.signedTransactions,
        bundle.targetBlock,
      );

      return {
        success: true,
        gasUsed: simulation.totalGasUsed,
        effectiveGasPrice: simulation.effectiveGasPrice,
        profit: simulation.coinbaseDiff,
      };
    } catch (error) {
      this.logger.warn(`Bundle simulation failed: ${error.message}`);
      return {
        success: false,
        gasUsed: '0',
        effectiveGasPrice: '0',
        profit: '0',
        error: error.message,
      };
    }
  }

  /**
   * Gets the current Flashbots bundle stats
   */
  async getBundleStats(bundleHash: string) {
    return this.relayService.getBundleStats(bundleHash);
  }

  /**
   * Checks if a bundle was included in a block
   */
  async checkBundleInclusion(
    bundleHash: string,
    blockNumber: number,
  ): Promise<boolean> {
    try {
      const stats = await this.relayService.getBundleStats(bundleHash);
      return stats.isIncluded && stats.blockNumber === blockNumber;
    } catch (error) {
      this.logger.warn(
        `Failed to check bundle inclusion: ${error.message}`,
      );
      return false;
    }
  }

  /**
   * Wraps a swap transaction for MEV protection
   */
  async protectSwapTransaction(params: {
    signedTx: string;
    maxBlockNumber: number;
  }): Promise<{ bundleHash: string; targetBlock: number }> {
    this.logger.debug('Protecting swap transaction with Flashbots');

    const currentBlock = await this.relayService.getCurrentBlockNumber();
    const targetBlock = Math.min(currentBlock + 1, params.maxBlockNumber);

    const bundle: FlashbotsBundle = {
      signedTransactions: [params.signedTx],
      targetBlock,
    };

    // Simulate before submitting
    const simulation = await this.simulateBundle(bundle);
    if (!simulation.success) {
      throw new Error(
        `Bundle simulation failed: ${simulation.error}`,
      );
    }

    const { bundleHash } = await this.submitBundle(bundle);

    return {
      bundleHash,
      targetBlock,
    };
  }
}
