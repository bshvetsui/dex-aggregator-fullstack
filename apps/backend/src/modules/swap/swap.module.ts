import { Module } from '@nestjs/common';
import { SwapController } from './swap.controller';
import { SwapService } from './swap.service';
import { DexModule } from '../dex/dex.module';
import { FlashbotsModule } from '../flashbots/flashbots.module';
import { BridgeModule } from '../bridge/bridge.module';

@Module({
  imports: [DexModule, FlashbotsModule, BridgeModule],
  controllers: [SwapController],
  providers: [SwapService],
  exports: [SwapService],
})
export class SwapModule {}
