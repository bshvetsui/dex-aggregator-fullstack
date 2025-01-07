import { Injectable, Logger } from '@nestjs/common';
import { IDexProvider, QuoteParams, SwapQuote } from '../interfaces/dex-provider.interface';

@Injectable()
export class ParaswapService implements IDexProvider {
  private readonly logger = new Logger(ParaswapService.name);
  readonly name = 'Paraswap';

  private readonly supportedChains = [1, 56, 137, 42161, 10, 43114];

  isSupported(chainId: number): boolean {
    return this.supportedChains.includes(chainId);
  }

  async getQuote(params: QuoteParams): Promise<SwapQuote> {
    this.logger.debug(`Getting Paraswap quote for ${params.fromToken} -> ${params.toToken}`);

    // TODO: Implement Paraswap SDK integration
    // Would use @paraswap/sdk

    const mockToAmount = this.calculateMockOutput(params.fromAmount);

    return {
      dexName: this.name,
      fromToken: params.fromToken,
      toToken: params.toToken,
      fromAmount: params.fromAmount,
      toAmount: mockToAmount,
      estimatedGas: '210000',
      route: [
        {
          protocol: 'Paraswap',
          pool: 'aggregated',
          tokenIn: params.fromToken,
          tokenOut: params.toToken,
          amountIn: params.fromAmount,
          amountOut: mockToAmount,
        },
      ],
      priceImpact: 0.24,
    };
  }

  private calculateMockOutput(input: string): string {
    const amount = BigInt(input);
    return (amount * BigInt(2018)).toString();
  }
}
