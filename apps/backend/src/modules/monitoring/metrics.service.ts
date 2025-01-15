import { Injectable } from '@nestjs/common';
import { InjectMetric } from '@willsoto/nestjs-prometheus';
import { Counter, Histogram, Gauge } from 'prom-client';

@Injectable()
export class MetricsService {
  constructor(
    @InjectMetric('swap_requests_total')
    public swapRequestsCounter: Counter<string>,

    @InjectMetric('swap_execution_duration_seconds')
    public swapDurationHistogram: Histogram<string>,

    @InjectMetric('bridge_transactions_total')
    public bridgeTransactionsCounter: Counter<string>,

    @InjectMetric('limit_orders_total')
    public limitOrdersGauge: Gauge<string>,

    @InjectMetric('quote_requests_total')
    public quoteRequestsCounter: Counter<string>,

    @InjectMetric('mev_protected_swaps_total')
    public mevProtectedCounter: Counter<string>,
  ) {}

  recordSwapRequest(chainId: number, dex: string) {
    this.swapRequestsCounter.inc({
      chain_id: chainId.toString(),
      dex,
    });
  }

  recordSwapDuration(chainId: number, dex: string, duration: number) {
    this.swapDurationHistogram.observe(
      {
        chain_id: chainId.toString(),
        dex,
      },
      duration,
    );
  }

  recordBridgeTransaction(fromChain: number, toChain: number, bridge: string) {
    this.bridgeTransactionsCounter.inc({
      from_chain: fromChain.toString(),
      to_chain: toChain.toString(),
      bridge,
    });
  }

  setActiveLimitOrders(count: number) {
    this.limitOrdersGauge.set(count);
  }

  recordQuoteRequest(chainId: number) {
    this.quoteRequestsCounter.inc({
      chain_id: chainId.toString(),
    });
  }

  recordMevProtectedSwap(chainId: number) {
    this.mevProtectedCounter.inc({
      chain_id: chainId.toString(),
    });
  }
}
