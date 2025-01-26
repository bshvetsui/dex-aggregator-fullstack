import { Module } from '@nestjs/common';
import { AnalyticsController } from './analytics.controller';
import { AnalyticsService } from './analytics.service';
import { ClickHouseService } from './clickhouse.service';
import { EventsCollectorService } from './events-collector.service';

@Module({
  controllers: [AnalyticsController],
  providers: [AnalyticsService, ClickHouseService, EventsCollectorService],
  exports: [EventsCollectorService],
})
export class AnalyticsModule {}
