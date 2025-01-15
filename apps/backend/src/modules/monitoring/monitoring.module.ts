import { Module } from '@nestjs/common';
import { PrometheusModule } from '@willsoto/nestjs-prometheus';
import { MetricsService } from './metrics.service';
import { MetricProviders } from './decorators/metrics.decorator';

@Module({
  imports: [
    PrometheusModule.register({
      defaultMetrics: {
        enabled: true,
      },
      defaultLabels: {
        app: 'dex-aggregator',
      },
    }),
  ],
  providers: [MetricsService, ...MetricProviders],
  exports: [MetricsService],
})
export class MonitoringModule {}
