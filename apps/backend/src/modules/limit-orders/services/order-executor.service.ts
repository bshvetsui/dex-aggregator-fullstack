import { Injectable, Logger } from '@nestjs/common';
import { LimitOrdersService } from '../limit-orders.service';
import { SwapQuote } from '../../dex/interfaces/dex-provider.interface';

@Injectable()
export class OrderExecutorService {
  private readonly logger = new Logger(OrderExecutorService.name);

  constructor(private readonly limitOrdersService: LimitOrdersService) {}

  /**
   * Executes a limit order when price target is reached
   */
  async executeOrder(orderId: string, quote: SwapQuote) {
    this.logger.log(`Executing limit order: ${orderId}`);

    try {
      // TODO: Build and sign transaction
      // TODO: Submit transaction to network
      // For now, simulate with a mock tx hash

      const txHash = `0x${Math.random().toString(16).substr(2, 64)}`;

      await this.limitOrdersService.fillOrder(orderId, txHash);

      this.logger.log(`Order ${orderId} executed successfully: ${txHash}`);

      return {
        orderId,
        txHash,
        status: 'filled',
        quote,
      };
    } catch (error) {
      this.logger.error(`Failed to execute order ${orderId}: ${error.message}`);
      throw error;
    }
  }
}
