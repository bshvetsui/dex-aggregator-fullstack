import { Controller, Get, Query, Param } from '@nestjs/common';
import { AnalyticsService } from './analytics.service';

@Controller('analytics')
export class AnalyticsController {
  constructor(private readonly analyticsService: AnalyticsService) {}

  @Get('swap-volume')
  async getSwapVolume(@Query('days') days?: string) {
    const daysNum = days ? parseInt(days, 10) : 7;
    return this.analyticsService.getSwapVolume(daysNum);
  }

  @Get('popular-pairs')
  async getPopularPairs(@Query('limit') limit?: string) {
    const limitNum = limit ? parseInt(limit, 10) : 10;
    return this.analyticsService.getPopularPairs(limitNum);
  }

  @Get('dex-stats')
  async getDexStats(@Query('days') days?: string) {
    const daysNum = days ? parseInt(days, 10) : 7;
    return this.analyticsService.getDexStats(daysNum);
  }

  @Get('mev-protection')
  async getMevProtectionStats(@Query('days') days?: string) {
    const daysNum = days ? parseInt(days, 10) : 7;
    return this.analyticsService.getMevProtectionStats(daysNum);
  }

  @Get('user/:address')
  async getUserActivity(@Param('address') address: string) {
    return this.analyticsService.getUserActivity(address);
  }

  @Get('bridge-stats')
  async getBridgeStats(@Query('days') days?: string) {
    const daysNum = days ? parseInt(days, 10) : 7;
    return this.analyticsService.getBridgeStats(daysNum);
  }
}
