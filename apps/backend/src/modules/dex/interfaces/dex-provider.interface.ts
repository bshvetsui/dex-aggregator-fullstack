export interface SwapQuote {
  dexName: string;
  fromToken: string;
  toToken: string;
  fromAmount: string;
  toAmount: string;
  estimatedGas: string;
  route: RouteStep[];
  priceImpact: number;
}

export interface RouteStep {
  protocol: string;
  pool: string;
  tokenIn: string;
  tokenOut: string;
  amountIn: string;
  amountOut: string;
}

export interface IDexProvider {
  name: string;
  getQuote(params: QuoteParams): Promise<SwapQuote>;
  isSupported(chainId: number): boolean;
}

export interface QuoteParams {
  fromToken: string;
  toToken: string;
  fromAmount: string;
  chainId: number;
  slippage?: number;
}
