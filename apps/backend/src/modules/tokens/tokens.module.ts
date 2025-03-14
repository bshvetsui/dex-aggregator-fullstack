import { Module } from '@nestjs/common';
import { TokensController } from './tokens.controller';
import { TokensService } from './tokens.service';
import { TokenListService } from './token-list.service';

@Module({
  controllers: [TokensController],
  providers: [TokensService, TokenListService],
  exports: [TokensService, TokenListService],
})
export class TokensModule {}
