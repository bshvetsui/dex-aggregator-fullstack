export interface BridgeQuote {
  bridgeName: string;
  fromChainId: number;
  toChainId: number;
  fromToken: string;
  toToken: string;
  fromAmount: string;
  toAmount: string;
  estimatedTime: number; // in seconds
  fees: BridgeFees;
  route: BridgeStep[];
}

export interface BridgeFees {
  gasFee: string;
  bridgeFee: string;
  totalFee: string;
}

export interface BridgeStep {
  action: 'bridge' | 'swap';
  protocol: string;
  fromToken: string;
  toToken: string;
  fromChainId: number;
  toChainId: number;
}

export interface IBridgeProvider {
  name: string;
  getQuote(params: BridgeQuoteParams): Promise<BridgeQuote>;
  getSupportedChains(): number[];
  supportsRoute(fromChainId: number, toChainId: number): boolean;
}

export interface BridgeQuoteParams {
  fromChainId: number;
  toChainId: number;
  fromToken: string;
  toToken: string;
  fromAmount: string;
  userAddress?: string;
}
