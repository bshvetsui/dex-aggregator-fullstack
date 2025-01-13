import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { EventEmitterModule } from '@nestjs/event-emitter';
import { ScheduleModule } from '@nestjs/schedule';
import { HealthModule } from './modules/health/health.module';
import { SwapModule } from './modules/swap/swap.module';
import { DexModule } from './modules/dex/dex.module';
import { FlashbotsModule } from './modules/flashbots/flashbots.module';
import { BridgeModule } from './modules/bridge/bridge.module';
import { LimitOrdersModule } from './modules/limit-orders/limit-orders.module';

@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
      envFilePath: '.env',
    }),
    EventEmitterModule.forRoot(),
    ScheduleModule.forRoot(),
    HealthModule,
    DexModule,
    FlashbotsModule,
    BridgeModule,
    LimitOrdersModule,
    SwapModule,
  ],
})
export class AppModule {}
