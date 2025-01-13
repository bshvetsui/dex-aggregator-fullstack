import { Injectable, Logger } from '@nestjs/common';
import { Cron, CronExpression } from '@nestjs/schedule';
import { DexAggregatorService } from '../../dex/services/dex-aggregator.service';
import { LimitOrdersService } from '../limit-orders.service';
import { OrderExecutorService } from './order-executor.service';

@Injectable()
export class PriceMonitorService {
  private readonly logger = new Logger(PriceMonitorService.name);

  constructor(
    private readonly limitOrdersService: LimitOrdersService,
    private readonly dexAggregator: DexAggregatorService,
    private readonly orderExecutor: OrderExecutorService,
  ) {}

  /**
   * Runs every minute to check if any pending orders can be filled
   */
  @Cron(CronExpression.EVERY_MINUTE)
  async checkPendingOrders() {
    const pendingOrders = await this.limitOrdersService.getPendingOrders();

    if (pendingOrders.length === 0) {
      return;
    }

    this.logger.debug(`Checking ${pendingOrders.length} pending orders`);

    for (const order of pendingOrders) {
      try {
        // Check if order has expired
        if (order.expiresAt && order.expiresAt < new Date()) {
          this.logger.log(`Order ${order.id} has expired`);
          // TODO: Mark as expired
          continue;
        }

        // Get current market price
        const quote = await this.dexAggregator.getBestQuote({
          fromToken: order.fromToken,
          toToken: order.toToken,
          fromAmount: order.fromAmount,
          chainId: order.chainId,
        });

        // Calculate current price (toAmount / fromAmount)
        const currentPrice =
          Number(quote.toAmount) / Number(order.fromAmount);
        const targetPrice = Number(order.targetPrice);

        this.logger.debug(
          `Order ${order.id}: current=${currentPrice}, target=${targetPrice}`,
        );

        // If current price meets or exceeds target, execute the order
        if (currentPrice >= targetPrice) {
          this.logger.log(
            `Order ${order.id} target price reached, executing...`,
          );
          await this.orderExecutor.executeOrder(order.id, quote);
        }
      } catch (error) {
        this.logger.error(
          `Failed to check order ${order.id}: ${error.message}`,
        );
      }
    }
  }
}
