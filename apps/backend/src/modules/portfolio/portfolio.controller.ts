import { Controller, Get, Post, Param, Query, Body } from '@nestjs/common';
import {
  PortfolioService,
  PortfolioSnapshot,
  PortfolioHistory,
  Transaction,
} from './portfolio.service';

@Controller('portfolio')
export class PortfolioController {
  constructor(private readonly portfolioService: PortfolioService) {}

  @Get(':userId')
  async getPortfolio(
    @Param('userId') userId: string,
  ): Promise<PortfolioSnapshot> {
    return this.portfolioService.getPortfolio(userId);
  }

  @Get(':userId/history')
  async getHistory(
    @Param('userId') userId: string,
    @Query('days') days?: string,
  ): Promise<PortfolioHistory> {
    const daysNum = days ? parseInt(days, 10) : 30;
    return this.portfolioService.getPortfolioHistory(userId, daysNum);
  }

  @Get(':userId/transactions')
  async getTransactions(
    @Param('userId') userId: string,
    @Query('limit') limit?: string,
  ): Promise<Transaction[]> {
    const limitNum = limit ? parseInt(limit, 10) : 50;
    return this.portfolioService.getTransactionHistory(userId, limitNum);
  }

  @Post(':userId/snapshot')
  async takeSnapshot(
    @Param('userId') userId: string,
  ): Promise<PortfolioSnapshot> {
    return this.portfolioService.takeSnapshot(userId);
  }

  @Get(':userId/metrics')
  async getMetrics(@Param('userId') userId: string): Promise<{
    totalTrades: number;
    successRate: number;
    averageGain: number;
    averageLoss: number;
    bestTrade: Transaction | null;
    worstTrade: Transaction | null;
  }> {
    return this.portfolioService.getPerformanceMetrics(userId);
  }

  @Post(':userId/transaction')
  async recordTransaction(
    @Param('userId') userId: string,
    @Body() transaction: Omit<Transaction, 'userId'>,
  ): Promise<void> {
    this.portfolioService.recordTransaction({
      ...transaction,
      userId,
    });
  }
}
