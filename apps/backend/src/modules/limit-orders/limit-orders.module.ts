import { Module } from '@nestjs/common';
import { LimitOrdersController } from './limit-orders.controller';
import { LimitOrdersService } from './limit-orders.service';
import { OrderExecutorService } from './services/order-executor.service';
import { PriceMonitorService } from './services/price-monitor.service';
import { DexModule } from '../dex/dex.module';

@Module({
  imports: [DexModule],
  controllers: [LimitOrdersController],
  providers: [LimitOrdersService, OrderExecutorService, PriceMonitorService],
  exports: [LimitOrdersService],
})
export class LimitOrdersModule {}
