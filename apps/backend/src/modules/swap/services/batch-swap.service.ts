import { Injectable, Logger } from '@nestjs/common';
import { DexAggregatorService } from '../../dex/services/dex-aggregator.service';
import { BatchSwapDto } from '../dto/batch-swap.dto';

interface BatchSwapResult {
  operations: Array<{
    index: number;
    fromToken: string;
    toToken: string;
    quote: any;
    estimatedGas: string;
  }>;
  totalGas: string;
  estimatedDuration: number;
}

@Injectable()
export class BatchSwapService {
  private readonly logger = new Logger(BatchSwapService.name);

  constructor(private readonly dexAggregator: DexAggregatorService) {}

  async prepareBatchSwap(dto: BatchSwapDto): Promise<BatchSwapResult> {
    this.logger.log(`Preparing batch swap with ${dto.operations.length} operations`);

    const chainId = dto.chainId || 1;
    const results = [];
    let totalGas = BigInt(0);

    // Process each operation in parallel
    const quotePromises = dto.operations.map(async (op, index) => {
      try {
        const quote = await this.dexAggregator.getBestQuote({
          fromToken: op.fromToken,
          toToken: op.toToken,
          fromAmount: op.fromAmount,
          chainId,
          slippage: op.slippage,
        });

        const gasUsed = BigInt(quote.estimatedGas || '0');
        totalGas += gasUsed;

        return {
          index,
          fromToken: op.fromToken,
          toToken: op.toToken,
          quote,
          estimatedGas: quote.estimatedGas,
        };
      } catch (error) {
        this.logger.error(`Failed to get quote for operation ${index}: ${error.message}`);
        throw error;
      }
    });

    const operationResults = await Promise.all(quotePromises);

    // Calculate estimated duration (assuming 12s per block)
    const estimatedBlocks = Math.ceil(dto.operations.length / 3); // ~3 swaps per block
    const estimatedDuration = estimatedBlocks * 12;

    return {
      operations: operationResults,
      totalGas: totalGas.toString(),
      estimatedDuration,
    };
  }

  async executeBatchSwap(dto: BatchSwapDto): Promise<any> {
    this.logger.log(`Executing batch swap for ${dto.userAddress}`);

    const preparation = await this.prepareBatchSwap(dto);

    // TODO: Build and submit batch transaction
    // This would use multicall contract or sequential transactions

    return {
      status: 'submitted',
      batchId: this.generateBatchId(),
      operations: preparation.operations.length,
      totalGas: preparation.totalGas,
      estimatedDuration: preparation.estimatedDuration,
      mevProtected: dto.useMevProtection || false,
    };
  }

  /**
   * Optimize batch order for minimal gas and better execution
   */
  optimizeBatchOrder(operations: any[]): any[] {
    // Sort operations to group similar token pairs
    return operations.sort((a, b) => {
      // Prioritize operations with same input token
      if (a.fromToken === b.fromToken) {
        return a.toToken.localeCompare(b.toToken);
      }
      return a.fromToken.localeCompare(b.fromToken);
    });
  }

  private generateBatchId(): string {
    return `batch_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
  }
}
