import { Module } from '@nestjs/common';
import { PriceGateway } from './gateways/price.gateway';
import { DexModule } from '../dex/dex.module';

@Module({
  imports: [DexModule],
  providers: [PriceGateway],
})
export class WebsocketModule {}
