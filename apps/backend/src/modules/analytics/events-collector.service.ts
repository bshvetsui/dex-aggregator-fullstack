import { Injectable, Logger } from '@nestjs/common';
import { OnEvent } from '@nestjs/event-emitter';
import { ClickHouseService } from './clickhouse.service';

@Injectable()
export class EventsCollectorService {
  private readonly logger = new Logger(EventsCollectorService.name);

  constructor(private readonly clickhouse: ClickHouseService) {}

  @OnEvent('swap.executed')
  async handleSwapExecuted(payload: any) {
    this.logger.debug('Collecting swap event');

    await this.clickhouse.insertSwapEvent({
      timestamp: new Date().toISOString(),
      user_address: payload.userAddress,
      from_token: payload.fromToken,
      to_token: payload.toToken,
      from_amount: payload.fromAmount,
      to_amount: payload.toAmount,
      dex_name: payload.dexName,
      chain_id: payload.chainId,
      tx_hash: payload.txHash || '',
      gas_used: payload.gasUsed || '0',
      mev_protected: payload.mevProtected ? 1 : 0,
    });
  }

  @OnEvent('bridge.executed')
  async handleBridgeExecuted(payload: any) {
    this.logger.debug('Collecting bridge event');

    await this.clickhouse.insertBridgeEvent({
      timestamp: new Date().toISOString(),
      user_address: payload.userAddress,
      from_chain_id: payload.fromChainId,
      to_chain_id: payload.toChainId,
      token: payload.token,
      amount: payload.amount,
      bridge_name: payload.bridgeName,
      tx_hash: payload.txHash || '',
    });
  }

  @OnEvent('limit_order.created')
  @OnEvent('limit_order.filled')
  @OnEvent('limit_order.cancelled')
  async handleLimitOrderEvent(payload: any) {
    this.logger.debug(`Collecting limit order event: ${payload.status}`);

    await this.clickhouse.insertLimitOrderEvent({
      timestamp: new Date().toISOString(),
      order_id: payload.orderId,
      user_address: payload.userAddress,
      from_token: payload.fromToken,
      to_token: payload.toToken,
      target_price: payload.targetPrice,
      status: payload.status,
      chain_id: payload.chainId,
    });
  }
}
