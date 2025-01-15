import { makeCounterProvider, makeHistogramProvider, makeGaugeProvider } from '@willsoto/nestjs-prometheus';

// Counter for total swap requests
export const SwapRequestsCounter = makeCounterProvider({
  name: 'swap_requests_total',
  help: 'Total number of swap requests',
  labelNames: ['chain_id', 'dex'],
});

// Histogram for swap execution duration
export const SwapDurationHistogram = makeHistogramProvider({
  name: 'swap_execution_duration_seconds',
  help: 'Swap execution duration in seconds',
  labelNames: ['chain_id', 'dex'],
  buckets: [0.1, 0.5, 1, 2, 5, 10],
});

// Counter for bridge transactions
export const BridgeTransactionsCounter = makeCounterProvider({
  name: 'bridge_transactions_total',
  help: 'Total number of bridge transactions',
  labelNames: ['from_chain', 'to_chain', 'bridge'],
});

// Gauge for active limit orders
export const LimitOrdersGauge = makeGaugeProvider({
  name: 'limit_orders_total',
  help: 'Number of active limit orders',
});

// Counter for quote requests
export const QuoteRequestsCounter = makeCounterProvider({
  name: 'quote_requests_total',
  help: 'Total number of quote requests',
  labelNames: ['chain_id'],
});

// Counter for MEV protected swaps
export const MevProtectedCounter = makeCounterProvider({
  name: 'mev_protected_swaps_total',
  help: 'Total number of MEV protected swaps',
  labelNames: ['chain_id'],
});

export const MetricProviders = [
  SwapRequestsCounter,
  SwapDurationHistogram,
  BridgeTransactionsCounter,
  LimitOrdersGauge,
  QuoteRequestsCounter,
  MevProtectedCounter,
];
