import { Injectable, Logger } from '@nestjs/common';
import { IDexProvider, QuoteParams, SwapQuote } from '../interfaces/dex-provider.interface';

@Injectable()
export class BalancerService implements IDexProvider {
  private readonly logger = new Logger(BalancerService.name);
  readonly name = 'Balancer';

  private readonly supportedChains = [1, 137, 42161, 10, 100];

  isSupported(chainId: number): boolean {
    return this.supportedChains.includes(chainId);
  }

  async getQuote(params: QuoteParams): Promise<SwapQuote> {
    this.logger.debug(`Getting Balancer quote for ${params.fromToken} -> ${params.toToken}`);

    // TODO: Implement Balancer SDK integration
    // Would use @balancer-labs/sdk

    const mockToAmount = this.calculateMockOutput(params.fromAmount);

    return {
      dexName: this.name,
      fromToken: params.fromToken,
      toToken: params.toToken,
      fromAmount: params.fromAmount,
      toAmount: mockToAmount,
      estimatedGas: '175000',
      route: [
        {
          protocol: 'Balancer',
          pool: '0x0000000000000000000000000000000000000005',
          tokenIn: params.fromToken,
          tokenOut: params.toToken,
          amountIn: params.fromAmount,
          amountOut: mockToAmount,
        },
      ],
      priceImpact: 0.27,
    };
  }

  private calculateMockOutput(input: string): string {
    const amount = BigInt(input);
    return (amount * BigInt(2010)).toString();
  }
}
