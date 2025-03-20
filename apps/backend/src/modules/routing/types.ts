export interface RouteHop {
  dex: string;
  fromToken: string;
  toToken: string;
  amountIn: string;
  amountOut: string;
  gasEstimate: number;
  pool?: string;
}

export interface Route {
  hops: RouteHop[];
  totalAmountIn: string;
  totalAmountOut: string;
  totalGas: number;
  priceImpact: number;
  score: number; // Higher is better
}

export interface SplitRoute {
  routes: Array<{
    route: Route;
    percentage: number;
    amountIn: string;
    amountOut: string;
  }>;
  totalAmountIn: string;
  totalAmountOut: string;
  totalGas: number;
  averagePriceImpact: number;
}

export interface OptimizationParams {
  fromToken: string;
  toToken: string;
  amount: string;
  chainId: number;
  maxHops?: number;
  maxSplits?: number;
  slippageTolerance?: number;
  gasPrice?: string;
  prioritizeGas?: boolean;
}

export interface TokenPair {
  token0: string;
  token1: string;
  dex: string;
  pool: string;
  liquidity?: string;
}
