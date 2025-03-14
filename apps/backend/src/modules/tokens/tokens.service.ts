import { Injectable, Logger } from '@nestjs/common';

export interface Token {
  address: string;
  symbol: string;
  name: string;
  decimals: number;
  chainId: number;
  logoUrl?: string;
  verified: boolean;
  tags?: string[];
  extensions?: Record<string, any>;
}

@Injectable()
export class TokensService {
  private readonly logger = new Logger(TokensService.name);
  private tokens: Map<string, Token> = new Map();

  constructor() {
    this.initializeDefaultTokens();
  }

  private initializeDefaultTokens() {
    const defaultTokens: Token[] = [
      {
        address: '0x0000000000000000000000000000000000000000',
        symbol: 'ETH',
        name: 'Ethereum',
        decimals: 18,
        chainId: 1,
        verified: true,
        tags: ['native', 'popular'],
      },
      {
        address: '0xa0b86991c6218b36c1d19d4a2e9eb0ce3606eb48',
        symbol: 'USDC',
        name: 'USD Coin',
        decimals: 6,
        chainId: 1,
        verified: true,
        tags: ['stablecoin', 'popular'],
      },
      {
        address: '0xdac17f958d2ee523a2206206994597c13d831ec7',
        symbol: 'USDT',
        name: 'Tether USD',
        decimals: 6,
        chainId: 1,
        verified: true,
        tags: ['stablecoin', 'popular'],
      },
      {
        address: '0x6b175474e89094c44da98b954eedeac495271d0f',
        symbol: 'DAI',
        name: 'Dai Stablecoin',
        decimals: 18,
        chainId: 1,
        verified: true,
        tags: ['stablecoin', 'popular'],
      },
      {
        address: '0x2260fac5e5542a773aa44fbcfedf7c193bc2c599',
        symbol: 'WBTC',
        name: 'Wrapped Bitcoin',
        decimals: 8,
        chainId: 1,
        verified: true,
        tags: ['wrapped', 'popular'],
      },
    ];

    defaultTokens.forEach((token) => {
      const key = this.getTokenKey(token.address, token.chainId);
      this.tokens.set(key, token);
    });

    this.logger.log(`Initialized ${defaultTokens.length} default tokens`);
  }

  getToken(address: string, chainId: number): Token | null {
    const key = this.getTokenKey(address, chainId);
    return this.tokens.get(key) || null;
  }

  getAllTokens(chainId?: number): Token[] {
    const allTokens = Array.from(this.tokens.values());

    if (chainId) {
      return allTokens.filter((token) => token.chainId === chainId);
    }

    return allTokens;
  }

  searchTokens(query: string, chainId?: number): Token[] {
    const lowerQuery = query.toLowerCase();
    let tokens = this.getAllTokens(chainId);

    return tokens.filter(
      (token) =>
        token.symbol.toLowerCase().includes(lowerQuery) ||
        token.name.toLowerCase().includes(lowerQuery) ||
        token.address.toLowerCase().includes(lowerQuery),
    );
  }

  addToken(token: Token): void {
    const key = this.getTokenKey(token.address, token.chainId);
    this.tokens.set(key, token);
    this.logger.log(`Added token: ${token.symbol} on chain ${token.chainId}`);
  }

  getPopularTokens(chainId: number, limit: number = 10): Token[] {
    return this.getAllTokens(chainId)
      .filter((token) => token.tags?.includes('popular'))
      .slice(0, limit);
  }

  getVerifiedTokens(chainId: number): Token[] {
    return this.getAllTokens(chainId).filter((token) => token.verified);
  }

  private getTokenKey(address: string, chainId: number): string {
    return `${chainId}:${address.toLowerCase()}`;
  }
}
