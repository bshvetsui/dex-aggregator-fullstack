import { Injectable, Logger } from '@nestjs/common';
import { IDexProvider, QuoteParams, SwapQuote } from '../interfaces/dex-provider.interface';

@Injectable()
export class UniswapV2Service implements IDexProvider {
  private readonly logger = new Logger(UniswapV2Service.name);
  readonly name = 'UniswapV2';

  private readonly supportedChains = [1, 42161, 137, 10, 8453]; // Ethereum, Arbitrum, Polygon, Optimism, Base

  isSupported(chainId: number): boolean {
    return this.supportedChains.includes(chainId);
  }

  async getQuote(params: QuoteParams): Promise<SwapQuote> {
    this.logger.debug(`Getting Uniswap V2 quote for ${params.fromToken} -> ${params.toToken}`);

    // TODO: Implement actual Uniswap V2 SDK integration
    // This would use @uniswap/v2-sdk to calculate routes and quotes

    // Mock implementation for now
    const mockToAmount = this.calculateMockOutput(params.fromAmount);

    return {
      dexName: this.name,
      fromToken: params.fromToken,
      toToken: params.toToken,
      fromAmount: params.fromAmount,
      toAmount: mockToAmount,
      estimatedGas: '150000',
      route: [
        {
          protocol: 'UniswapV2',
          pool: '0x0000000000000000000000000000000000000001',
          tokenIn: params.fromToken,
          tokenOut: params.toToken,
          amountIn: params.fromAmount,
          amountOut: mockToAmount,
        },
      ],
      priceImpact: 0.3,
    };
  }

  private calculateMockOutput(input: string): string {
    // Simple mock calculation - multiply by 2000 for ETH->USDC simulation
    const amount = BigInt(input);
    return (amount * BigInt(2000)).toString();
  }
}
