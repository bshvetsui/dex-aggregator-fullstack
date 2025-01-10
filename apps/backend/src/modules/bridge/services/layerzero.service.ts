import { Injectable, Logger } from '@nestjs/common';
import {
  IBridgeProvider,
  BridgeQuoteParams,
  BridgeQuote,
} from '../interfaces/bridge-provider.interface';

@Injectable()
export class LayerZeroService implements IBridgeProvider {
  private readonly logger = new Logger(LayerZeroService.name);
  readonly name = 'LayerZero';

  private readonly supportedChains = [1, 56, 43114, 137, 42161, 10, 8453, 250];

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
      `Getting LayerZero bridge quote from chain ${params.fromChainId} to ${params.toChainId}`,
    );

    // TODO: Implement actual LayerZero integration
    // LayerZero is primarily a messaging protocol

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
      estimatedTime: 450, // 7.5 minutes
      fees: mockFees,
      route: [
        {
          action: 'bridge',
          protocol: 'LayerZero',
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
    return ((amount * BigInt(9980)) / BigInt(10000)).toString();
  }

  private calculateMockFees(input: string) {
    const amount = BigInt(input);
    const bridgeFee = (amount * BigInt(20)) / BigInt(10000);

    return {
      gasFee: '90000000000000',
      bridgeFee: bridgeFee.toString(),
      totalFee: (bridgeFee + BigInt('90000000000000')).toString(),
    };
  }
}
