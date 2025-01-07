import { Injectable, Logger } from '@nestjs/common';
import { IDexProvider, QuoteParams, SwapQuote } from '../interfaces/dex-provider.interface';

@Injectable()
export class PancakeswapService implements IDexProvider {
  private readonly logger = new Logger(PancakeswapService.name);
  readonly name = 'Pancakeswap';

  private readonly supportedChains = [56, 1, 8453]; // BSC, Ethereum, Base

  isSupported(chainId: number): boolean {
    return this.supportedChains.includes(chainId);
  }

  async getQuote(params: QuoteParams): Promise<SwapQuote> {
    this.logger.debug(`Getting Pancakeswap quote for ${params.fromToken} -> ${params.toToken}`);

    // TODO: Implement Pancakeswap SDK integration

    const mockToAmount = this.calculateMockOutput(params.fromAmount);

    return {
      dexName: this.name,
      fromToken: params.fromToken,
      toToken: params.toToken,
      fromAmount: params.fromAmount,
      toAmount: mockToAmount,
      estimatedGas: '145000',
      route: [
        {
          protocol: 'Pancakeswap',
          pool: '0x0000000000000000000000000000000000000004',
          tokenIn: params.fromToken,
          tokenOut: params.toToken,
          amountIn: params.fromAmount,
          amountOut: mockToAmount,
        },
      ],
      priceImpact: 0.28,
    };
  }

  private calculateMockOutput(input: string): string {
    const amount = BigInt(input);
    return (amount * BigInt(2005)).toString();
  }
}
