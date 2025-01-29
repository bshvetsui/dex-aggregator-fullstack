import { Module } from '@nestjs/common';
import { SwapController } from './swap.controller';
import { SwapService } from './swap.service';
import { SwapHistoryService } from './swap-history.service';
import { DexModule } from '../dex/dex.module';
import { FlashbotsModule } from '../flashbots/flashbots.module';
import { BridgeModule } from '../bridge/bridge.module';

@Module({
  imports: [DexModule, FlashbotsModule, BridgeModule],
  controllers: [SwapController],
  providers: [SwapService, SwapHistoryService],
  exports: [SwapService, SwapHistoryService],
})
export class SwapModule {}
