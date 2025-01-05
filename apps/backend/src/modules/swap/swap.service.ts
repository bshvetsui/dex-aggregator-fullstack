import { Injectable } from '@nestjs/common';
import { GetQuoteDto } from './dto/get-quote.dto';

@Injectable()
export class SwapService {
  async getQuote(dto: GetQuoteDto) {
    // TODO: Implement aggregation logic across DEXes
    return {
      fromToken: dto.fromToken,
      toToken: dto.toToken,
      fromAmount: dto.fromAmount,
      toAmount: '0',
      route: [],
      estimatedGas: '0',
      mevProtection: true,
    };
  }

  async getSupportedTokens() {
    // TODO: Return list of supported tokens
    return {
      tokens: [
        {
          address: '0x0000000000000000000000000000000000000000',
          symbol: 'ETH',
          name: 'Ethereum',
          decimals: 18,
        },
        {
          address: '0xa0b86991c6218b36c1d19d4a2e9eb0ce3606eb48',
          symbol: 'USDC',
          name: 'USD Coin',
          decimals: 6,
        },
      ],
    };
  }
}
