import { Injectable, Logger } from '@nestjs/common';
import { IDexProvider, QuoteParams, SwapQuote } from '../interfaces/dex-provider.interface';

@Injectable()
export class SushiswapService implements IDexProvider {
  private readonly logger = new Logger(SushiswapService.name);
  readonly name = 'Sushiswap';

  private readonly supportedChains = [1, 42161, 137, 10, 8453];

  isSupported(chainId: number): boolean {
    return this.supportedChains.includes(chainId);
  }

  async getQuote(params: QuoteParams): Promise<SwapQuote> {
    this.logger.debug(`Getting Sushiswap quote for ${params.fromToken} -> ${params.toToken}`);

    // TODO: Implement Sushiswap SDK integration

    const mockToAmount = this.calculateMockOutput(params.fromAmount);

    return {
      dexName: this.name,
      fromToken: params.fromToken,
      toToken: params.toToken,
      fromAmount: params.fromAmount,
      toAmount: mockToAmount,
      estimatedGas: '155000',
      route: [
        {
          protocol: 'Sushiswap',
          pool: '0x0000000000000000000000000000000000000003',
          tokenIn: params.fromToken,
          tokenOut: params.toToken,
          amountIn: params.fromAmount,
          amountOut: mockToAmount,
        },
      ],
      priceImpact: 0.35,
    };
  }

  private calculateMockOutput(input: string): string {
    const amount = BigInt(input);
    return (amount * BigInt(1995)).toString();
  }
}
