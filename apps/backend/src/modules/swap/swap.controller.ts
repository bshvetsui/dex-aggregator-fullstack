import { Controller, Get, Post, Body } from '@nestjs/common';
import { SwapService } from './swap.service';
import { GetQuoteDto } from './dto/get-quote.dto';

@Controller('swap')
export class SwapController {
  constructor(private readonly swapService: SwapService) {}

  @Post('quote')
  async getQuote(@Body() dto: GetQuoteDto) {
    return this.swapService.getQuote(dto);
  }

  @Get('supported-tokens')
  async getSupportedTokens() {
    return this.swapService.getSupportedTokens();
  }
}
