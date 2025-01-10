import { Injectable, Logger } from '@nestjs/common';
import {
  IBridgeProvider,
  BridgeQuoteParams,
  BridgeQuote,
} from '../interfaces/bridge-provider.interface';

@Injectable()
export class SocketService implements IBridgeProvider {
  private readonly logger = new Logger(SocketService.name);
  readonly name = 'Socket';

  private readonly supportedChains = [1, 10, 56, 137, 42161, 43114, 8453];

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
      `Getting Socket bridge quote from chain ${params.fromChainId} to ${params.toChainId}`,
    );

    // TODO: Implement actual Socket API integration
    // Would use @socket.tech/plugin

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
      estimatedTime: 300, // 5 minutes
      fees: mockFees,
      route: [
        {
          action: 'bridge',
          protocol: 'Socket',
          fromToken: params.fromToken,
          toToken: params.toToken,
          fromChainId: params.fromChainId,
          toChainId: params.toChainId,
        },
      ],
    };
  }

  private calculateMockOutput(input: string): string {
    // Simulate small slippage during bridge
    const amount = BigInt(input);
    return ((amount * BigInt(9975)) / BigInt(10000)).toString();
  }

  private calculateMockFees(input: string) {
    const amount = BigInt(input);
    const bridgeFee = (amount * BigInt(25)) / BigInt(10000);

    return {
      gasFee: '100000000000000', // 0.0001 ETH
      bridgeFee: bridgeFee.toString(),
      totalFee: (bridgeFee + BigInt('100000000000000')).toString(),
    };
  }
}
