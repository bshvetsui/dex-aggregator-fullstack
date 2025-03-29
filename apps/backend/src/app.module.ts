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
import { MonitoringModule } from './modules/monitoring/monitoring.module';
import { WebsocketModule } from './modules/websocket/websocket.module';
import { AnalyticsModule } from './modules/analytics/analytics.module';
import { NotificationsModule } from './modules/notifications/notifications.module';
import { TokensModule } from './modules/tokens/tokens.module';
import { PriceAlertsModule } from './modules/price-alerts/price-alerts.module';
import { RoutingModule } from './modules/routing/routing.module';
import { SimulationModule } from './modules/simulation/simulation.module';
import { PortfolioModule } from './modules/portfolio/portfolio.module';
import { PoolAnalyticsModule } from './modules/pool-analytics/pool-analytics.module';
import { UserPreferencesModule } from './modules/user-preferences/user-preferences.module';

@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
      envFilePath: '.env',
    }),
    EventEmitterModule.forRoot(),
    ScheduleModule.forRoot(),
    MonitoringModule,
    AnalyticsModule,
    NotificationsModule,
    TokensModule,
    PriceAlertsModule,
    RoutingModule,
    SimulationModule,
    PortfolioModule,
    PoolAnalyticsModule,
    UserPreferencesModule,
    HealthModule,
    DexModule,
    FlashbotsModule,
    BridgeModule,
    LimitOrdersModule,
    WebsocketModule,
    SwapModule,
  ],
})
export class AppModule {}
