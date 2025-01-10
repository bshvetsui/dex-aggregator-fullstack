import { Injectable, Logger } from '@nestjs/common';
import {
  IBridgeProvider,
  BridgeQuoteParams,
  BridgeQuote,
} from '../interfaces/bridge-provider.interface';

@Injectable()
export class StargateBridgeService implements IBridgeProvider {
  private readonly logger = new Logger(StargateBridgeService.name);
  readonly name = 'Stargate';

  private readonly supportedChains = [1, 56, 43114, 137, 42161, 10, 8453];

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
      `Getting Stargate bridge quote from chain ${params.fromChainId} to ${params.toChainId}`,
    );

    // TODO: Implement actual Stargate Finance integration
    // Stargate uses LayerZero for messaging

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
      estimatedTime: 600, // 10 minutes
      fees: mockFees,
      route: [
        {
          action: 'bridge',
          protocol: 'Stargate',
          fromToken: params.fromToken,
          toToken: params.toToken,
          fromChainId: params.fromChainId,
          toChainId: params.toChainId,
        },
      ],
    };
  }

  private calculateMockOutput(input: string): string {
    const amount = BigInt(input);
    return ((amount * BigInt(9970)) / BigInt(10000)).toString();
  }

  private calculateMockFees(input: string) {
    const amount = BigInt(input);
    const bridgeFee = (amount * BigInt(30)) / BigInt(10000);

    return {
      gasFee: '120000000000000',
      bridgeFee: bridgeFee.toString(),
      totalFee: (bridgeFee + BigInt('120000000000000')).toString(),
    };
  }
}
