import { Injectable, Logger } from '@nestjs/common';
import {
  IBridgeProvider,
  BridgeQuoteParams,
  BridgeQuote,
} from '../interfaces/bridge-provider.interface';

@Injectable()
export class AcrossService implements IBridgeProvider {
  private readonly logger = new Logger(AcrossService.name);
  readonly name = 'Across';

  private readonly supportedChains = [1, 10, 137, 42161, 8453];

  getSupportedChains(): number[] {
    return this.supportedChains;
  }

  supportsRoute(fromChainId: number, toChainId: number): boolean {
    return (
      this.supportedChains.includes(fromChainId) &&
      this.supportedChains.includes(toChainId) &&
      fromChainId !== toChainId
    );
  }

  async getQuote(params: BridgeQuoteParams): Promise<BridgeQuote> {
    this.logger.debug(
      `Getting Across bridge quote from chain ${params.fromChainId} to ${params.toChainId}`,
    );

    // TODO: Implement actual Across Protocol SDK integration
    // Would use @across-protocol/sdk

    const mockToAmount = this.calculateMockOutput(params.fromAmount);
    const mockFees = this.calculateMockFees(params.fromAmount);

    return {
      bridgeName: this.name,
      fromChainId: params.fromChainId,
      toChainId: params.toChainId,
      fromToken: params.fromToken,
      toToken: params.toToken,
      fromAmount: params.fromAmount,
      toAmount: mockToAmount,
      estimatedTime: 180, // 3 minutes - Across is fast
      fees: mockFees,
      route: [
        {
          action: 'bridge',
          protocol: 'Across',
          fromToken: params.fromToken,
          toToken: params.toToken,
          fromChainId: params.fromChainId,
          toChainId: params.toChainId,
        },
      ],
    };
  }

  private calculateMockOutput(input: string): string {
    // Across typically has better rates due to relayer competition
    const amount = BigInt(input);
    return ((amount * BigInt(9985)) / BigInt(10000)).toString();
  }

  private calculateMockFees(input: string) {
    const amount = BigInt(input);
    const bridgeFee = (amount * BigInt(15)) / BigInt(10000);

    return {
      gasFee: '80000000000000', // Lower gas
      bridgeFee: bridgeFee.toString(),
      totalFee: (bridgeFee + BigInt('80000000000000')).toString(),
    };
  }
}
