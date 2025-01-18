export interface SwapQuote {
  dexName: string;
  fromToken: string;
  toToken: string;
  fromAmount: string;
  toAmount: string;
  estimatedGas: string;
  route: RouteStep[];
  priceImpact: number;
  mevProtection?: boolean;
}

export interface RouteStep {
  protocol: string;
  pool: string;
  tokenIn: string;
  tokenOut: string;
  amountIn: string;
  amountOut: string;
}

export interface QuoteComparison {
  quotes: SwapQuote[];
  bestQuote: SwapQuote;
  savings: string;
}
