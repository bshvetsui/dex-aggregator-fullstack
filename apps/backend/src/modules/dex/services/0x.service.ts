import { Injectable, Logger } from '@nestjs/common';
import { IDexProvider, QuoteParams, SwapQuote } from '../interfaces/dex-provider.interface';

@Injectable()
export class ZeroXService implements IDexProvider {
  private readonly logger = new Logger(ZeroXService.name);
  readonly name = '0x';

  private readonly supportedChains = [1, 56, 137, 42161, 10, 8453];

  isSupported(chainId: number): boolean {
    return this.supportedChains.includes(chainId);
  }

  async getQuote(params: QuoteParams): Promise<SwapQuote> {
    this.logger.debug(`Getting 0x quote for ${params.fromToken} -> ${params.toToken}`);

    // TODO: Implement 0x API integration
    // Would use @0x/protocol-utils

    const mockToAmount = this.calculateMockOutput(params.fromAmount);

    return {
      dexName: this.name,
      fromToken: params.fromToken,
      toToken: params.toToken,
      fromAmount: params.fromAmount,
      toAmount: mockToAmount,
      estimatedGas: '195000',
      route: [
        {
          protocol: '0x',
          pool: 'aggregated',
          tokenIn: params.fromToken,
          tokenOut: params.toToken,
          amountIn: params.fromAmount,
          amountOut: mockToAmount,
        },
      ],
      priceImpact: 0.26,
    };
  }

  private calculateMockOutput(input: string): string {
    const amount = BigInt(input);
    return (amount * BigInt(2012)).toString();
  }
}
