import { Controller, Get, Param, Query } from '@nestjs/common';
import {
  PoolAnalyticsService,
  PoolInfo,
  PoolAnalytics,
} from './pool-analytics.service';

@Controller('pools')
export class PoolAnalyticsController {
  constructor(private readonly poolAnalytics: PoolAnalyticsService) {}

  @Get('top/volume')
  async getTopByVolume(
    @Query('chainId') chainId?: string,
    @Query('limit') limit?: string,
  ): Promise<PoolInfo[]> {
    const chainIdNum = chainId ? parseInt(chainId, 10) : undefined;
    const limitNum = limit ? parseInt(limit, 10) : 10;
    return this.poolAnalytics.getTopPoolsByVolume(chainIdNum, limitNum);
  }

  @Get('top/liquidity')
  async getTopByLiquidity(
    @Query('chainId') chainId?: string,
    @Query('limit') limit?: string,
  ): Promise<PoolInfo[]> {
    const chainIdNum = chainId ? parseInt(chainId, 10) : undefined;
    const limitNum = limit ? parseInt(limit, 10) : 10;
    return this.poolAnalytics.getTopPoolsByLiquidity(chainIdNum, limitNum);
  }

  @Get('top/apy')
  async getTopByAPY(
    @Query('chainId') chainId?: string,
    @Query('limit') limit?: string,
  ): Promise<PoolInfo[]> {
    const chainIdNum = chainId ? parseInt(chainId, 10) : undefined;
    const limitNum = limit ? parseInt(limit, 10) : 10;
    return this.poolAnalytics.getTopPoolsByAPY(chainIdNum, limitNum);
  }

  @Get('search')
  async searchPools(
    @Query('q') query: string,
    @Query('chainId') chainId?: string,
  ): Promise<PoolInfo[]> {
    const chainIdNum = chainId ? parseInt(chainId, 10) : undefined;
    return this.poolAnalytics.searchPools(query, chainIdNum);
  }

  @Get('stats')
  async getStats(@Query('chainId') chainId?: string): Promise<{
    totalPools: number;
    totalLiquidityUsd: number;
    total24hVolume: number;
    total24hFees: number;
    averageAPY: number;
  }> {
    const chainIdNum = chainId ? parseInt(chainId, 10) : undefined;
    return this.poolAnalytics.getPoolStats(chainIdNum);
  }

  @Get('token/:address')
  async getPoolsForToken(
    @Param('address') address: string,
    @Query('chainId') chainId: string,
  ): Promise<PoolInfo[]> {
    const chainIdNum = parseInt(chainId, 10) || 1;
    return this.poolAnalytics.getPoolsForToken(address, chainIdNum);
  }

  @Get(':address')
  async getPool(
    @Param('address') address: string,
    @Query('chainId') chainId: string,
  ): Promise<PoolInfo | null> {
    const chainIdNum = parseInt(chainId, 10) || 1;
    return this.poolAnalytics.getPool(address, chainIdNum);
  }

  @Get(':address/analytics')
  async getPoolAnalytics(
    @Param('address') address: string,
    @Query('chainId') chainId: string,
    @Query('timeframe') timeframe?: '24h' | '7d' | '30d',
  ): Promise<PoolAnalytics | null> {
    const chainIdNum = parseInt(chainId, 10) || 1;
    return this.poolAnalytics.getPoolAnalytics(
      address,
      chainIdNum,
      timeframe || '24h',
    );
  }
}
