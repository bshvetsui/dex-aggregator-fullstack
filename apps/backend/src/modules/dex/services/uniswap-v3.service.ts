import { Injectable, Logger } from '@nestjs/common';
import { IDexProvider, QuoteParams, SwapQuote } from '../interfaces/dex-provider.interface';

@Injectable()
export class UniswapV3Service implements IDexProvider {
  private readonly logger = new Logger(UniswapV3Service.name);
  readonly name = 'UniswapV3';

  private readonly supportedChains = [1, 42161, 137, 10, 8453];

  isSupported(chainId: number): boolean {
    return this.supportedChains.includes(chainId);
  }

  async getQuote(params: QuoteParams): Promise<SwapQuote> {
    this.logger.debug(`Getting Uniswap V3 quote for ${params.fromToken} -> ${params.toToken}`);

    // TODO: Implement actual Uniswap V3 SDK integration
    // This would use @uniswap/v3-sdk and @uniswap/smart-order-router

    const mockToAmount = this.calculateMockOutput(params.fromAmount);

    return {
      dexName: this.name,
      fromToken: params.fromToken,
      toToken: params.toToken,
      fromAmount: params.fromAmount,
      toAmount: mockToAmount,
      estimatedGas: '180000',
      route: [
        {
          protocol: 'UniswapV3',
          pool: '0x0000000000000000000000000000000000000002',
          tokenIn: params.fromToken,
          tokenOut: params.toToken,
          amountIn: params.fromAmount,
          amountOut: mockToAmount,
        },
      ],
      priceImpact: 0.25,
    };
  }

  private calculateMockOutput(input: string): string {
    // V3 typically has better rates due to concentrated liquidity
    const amount = BigInt(input);
    return (amount * BigInt(2015)).toString();
  }
}
