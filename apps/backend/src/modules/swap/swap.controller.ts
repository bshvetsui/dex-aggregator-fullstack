import { Controller, Get, Post, Body, Param, Query } from '@nestjs/common';
import { SwapService } from './swap.service';
import { SwapHistoryService } from './swap-history.service';
import { BatchSwapService } from './services/batch-swap.service';
import { GetQuoteDto } from './dto/get-quote.dto';
import { ExecuteSwapDto } from './dto/execute-swap.dto';
import { CrossChainSwapDto } from './dto/cross-chain-swap.dto';
import { BatchSwapDto } from './dto/batch-swap.dto';

@Controller('swap')
export class SwapController {
  constructor(
    private readonly swapService: SwapService,
    private readonly historyService: SwapHistoryService,
    private readonly batchSwapService: BatchSwapService,
  ) {}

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

  @Post('cross-chain/quote')
  async getCrossChainQuote(@Body() dto: CrossChainSwapDto) {
    return this.swapService.getCrossChainQuote(dto);
  }

  @Post('cross-chain/execute')
  async executeCrossChainSwap(@Body() dto: CrossChainSwapDto) {
    return this.swapService.executeCrossChainSwap(dto);
  }

  @Get('supported-tokens')
  async getSupportedTokens() {
    return this.swapService.getSupportedTokens();
  }

  @Get('supported-bridges')
  async getSupportedBridgeRoutes() {
    return this.swapService.getSupportedBridgeRoutes();
  }

  @Get('history/:address')
  async getUserHistory(
    @Param('address') address: string,
    @Query('limit') limit?: string,
  ) {
    const limitNum = limit ? parseInt(limit, 10) : 50;
    return this.historyService.getUserHistory(address, limitNum);
  }

  @Get('history/:address/stats')
  async getUserStats(@Param('address') address: string) {
    return this.historyService.getStats(address);
  }

  @Get('transaction/:id')
  async getTransaction(@Param('id') id: string) {
    return this.historyService.getTransaction(id);
  }

  @Post('batch/prepare')
  async prepareBatchSwap(@Body() dto: BatchSwapDto) {
    return this.batchSwapService.prepareBatchSwap(dto);
  }

  @Post('batch/execute')
  async executeBatchSwap(@Body() dto: BatchSwapDto) {
    return this.batchSwapService.executeBatchSwap(dto);
  }
}
