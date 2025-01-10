import { Module } from '@nestjs/common';
import { BridgeAggregatorService } from './services/bridge-aggregator.service';
import { SocketService } from './services/socket.service';
import { AcrossService } from './services/across.service';
import { StargateBridgeService } from './services/stargate.service';
import { LayerZeroService } from './services/layerzero.service';

@Module({
  providers: [
    BridgeAggregatorService,
    SocketService,
    AcrossService,
    StargateBridgeService,
    LayerZeroService,
  ],
  exports: [BridgeAggregatorService],
})
export class BridgeModule {}
