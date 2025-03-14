import { Controller, Get, Query, Param } from '@nestjs/common';
import { TokensService } from './tokens.service';
import { TokenListService } from './token-list.service';

@Controller('tokens')
export class TokensController {
  constructor(
    private readonly tokensService: TokensService,
    private readonly tokenListService: TokenListService,
  ) {}

  @Get()
  async getAllTokens(@Query('chainId') chainId?: string) {
    const chainIdNum = chainId ? parseInt(chainId, 10) : undefined;
    return this.tokensService.getAllTokens(chainIdNum);
  }

  @Get('search')
  async searchTokens(
    @Query('q') query: string,
    @Query('chainId') chainId?: string,
  ) {
    const chainIdNum = chainId ? parseInt(chainId, 10) : undefined;
    return this.tokensService.searchTokens(query, chainIdNum);
  }

  @Get('popular')
  async getPopularTokens(
    @Query('chainId') chainId: string,
    @Query('limit') limit?: string,
  ) {
    const chainIdNum = parseInt(chainId, 10) || 1;
    const limitNum = limit ? parseInt(limit, 10) : 10;
    return this.tokensService.getPopularTokens(chainIdNum, limitNum);
  }

  @Get('verified')
  async getVerifiedTokens(@Query('chainId') chainId: string) {
    const chainIdNum = parseInt(chainId, 10) || 1;
    return this.tokensService.getVerifiedTokens(chainIdNum);
  }

  @Get('lists')
  async getTokenLists() {
    return this.tokenListService.getAllLists();
  }

  @Get('lists/:name')
  async getTokenList(@Param('name') name: string) {
    return this.tokenListService.getList(name);
  }

  @Get(':address')
  async getToken(
    @Param('address') address: string,
    @Query('chainId') chainId: string,
  ) {
    const chainIdNum = parseInt(chainId, 10) || 1;
    return this.tokensService.getToken(address, chainIdNum);
  }
}
