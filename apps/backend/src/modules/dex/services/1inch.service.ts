import { Injectable, Logger } from '@nestjs/common';
import { IDexProvider, QuoteParams, SwapQuote } from '../interfaces/dex-provider.interface';

@Injectable()
export class OneInchService implements IDexProvider {
  private readonly logger = new Logger(OneInchService.name);
  readonly name = '1inch';

  private readonly supportedChains = [1, 56, 137, 42161, 10, 8453];

  isSupported(chainId: number): boolean {
    return this.supportedChains.includes(chainId);
  }

  async getQuote(params: QuoteParams): Promise<SwapQuote> {
    this.logger.debug(`Getting 1inch quote for ${params.fromToken} -> ${params.toToken}`);

    // TODO: Implement 1inch API integration
    // Would use @1inch/limit-order-protocol-utils

    const mockToAmount = this.calculateMockOutput(params.fromAmount);

    return {
      dexName: this.name,
      fromToken: params.fromToken,
      toToken: params.toToken,
      fromAmount: params.fromAmount,
      toAmount: mockToAmount,
      estimatedGas: '200000',
      route: [
        {
          protocol: '1inch',
          pool: 'aggregated',
          tokenIn: params.fromToken,
          tokenOut: params.toToken,
          amountIn: params.fromAmount,
          amountOut: mockToAmount,
        },
      ],
      priceImpact: 0.22,
    };
  }

  private calculateMockOutput(input: string): string {
    // 1inch typically finds good routes through aggregation
    const amount = BigInt(input);
    return (amount * BigInt(2020)).toString();
  }
}
