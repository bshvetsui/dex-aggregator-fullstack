import { Module } from '@nestjs/common';
import { RoutingController } from './routing.controller';
import { RoutingOptimizerService } from './routing-optimizer.service';
import { RouteGraphService } from './route-graph.service';
import { DexModule } from '../dex/dex.module';

@Module({
  imports: [DexModule],
  controllers: [RoutingController],
  providers: [RoutingOptimizerService, RouteGraphService],
  exports: [RoutingOptimizerService, RouteGraphService],
})
export class RoutingModule {}
