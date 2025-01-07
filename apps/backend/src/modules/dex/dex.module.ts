import { Module } from '@nestjs/common';
import { DexAggregatorService } from './services/dex-aggregator.service';
import { UniswapV2Service } from './services/uniswap-v2.service';
import { UniswapV3Service } from './services/uniswap-v3.service';
import { SushiswapService } from './services/sushiswap.service';
import { PancakeswapService } from './services/pancakeswap.service';
import { OneInchService } from './services/1inch.service';
import { ParaswapService } from './services/paraswap.service';
import { ZeroXService } from './services/0x.service';
import { CowProtocolService } from './services/cow-protocol.service';
import { BalancerService } from './services/balancer.service';

@Module({
  providers: [
    DexAggregatorService,
    UniswapV2Service,
    UniswapV3Service,
    SushiswapService,
    PancakeswapService,
    OneInchService,
    ParaswapService,
    ZeroXService,
    CowProtocolService,
    BalancerService,
  ],
  exports: [DexAggregatorService],
})
export class DexModule {}
