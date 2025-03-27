import { Module } from '@nestjs/common';
import { PoolAnalyticsController } from './pool-analytics.controller';
import { PoolAnalyticsService } from './pool-analytics.service';

@Module({
  controllers: [PoolAnalyticsController],
  providers: [PoolAnalyticsService],
  exports: [PoolAnalyticsService],
})
export class PoolAnalyticsModule {}
