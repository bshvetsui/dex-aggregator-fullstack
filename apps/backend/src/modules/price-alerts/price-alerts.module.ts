import { Module } from '@nestjs/common';
import { PriceAlertsController } from './price-alerts.controller';
import { PriceAlertsService } from './price-alerts.service';
import { AlertMonitorService } from './alert-monitor.service';
import { AlertNotificationListener } from './alert-notification.listener';
import { DexModule } from '../dex/dex.module';
import { NotificationsModule } from '../notifications/notifications.module';

@Module({
  imports: [DexModule, NotificationsModule],
  controllers: [PriceAlertsController],
  providers: [
    PriceAlertsService,
    AlertMonitorService,
    AlertNotificationListener,
  ],
  exports: [PriceAlertsService],
})
export class PriceAlertsModule {}
