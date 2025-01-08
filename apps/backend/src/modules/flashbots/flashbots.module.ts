import { Module } from '@nestjs/common';
import { FlashbotsService } from './flashbots.service';
import { FlashbotsRelayService } from './flashbots-relay.service';

@Module({
  providers: [FlashbotsService, FlashbotsRelayService],
  exports: [FlashbotsService],
})
export class FlashbotsModule {}
