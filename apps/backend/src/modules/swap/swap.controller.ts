import { Controller, Get, Post, Body } from '@nestjs/common';
import { SwapService } from './swap.service';
import { GetQuoteDto } from './dto/get-quote.dto';
import { ExecuteSwapDto } from './dto/execute-swap.dto';

@Controller('swap')
export class SwapController {
  constructor(private readonly swapService: SwapService) {}

  @Post('quote')
  async getQuote(@Body() dto: GetQuoteDto) {
    return this.swapService.getQuote(dto);
  }

  @Post('quotes/all')
  async getAllQuotes(@Body() dto: GetQuoteDto) {
    return this.swapService.getAllQuotes(dto);
  }

  @Post('execute')
  async executeSwap(@Body() dto: ExecuteSwapDto) {
    return this.swapService.executeSwap(dto);
  }

  @Get('supported-tokens')
  async getSupportedTokens() {
    return this.swapService.getSupportedTokens();
  }
}
