import { Injectable, Logger } from '@nestjs/common';
import { TokensService, Token } from './tokens.service';

export interface TokenList {
  name: string;
  version: {
    major: number;
    minor: number;
    patch: number;
  };
  tokens: Token[];
  timestamp: string;
  logoURI?: string;
  keywords?: string[];
}

@Injectable()
export class TokenListService {
  private readonly logger = new Logger(TokenListService.name);
  private lists: Map<string, TokenList> = new Map();

  constructor(private readonly tokensService: TokensService) {
    this.initializeDefaultLists();
  }

  private initializeDefaultLists() {
    // Create default token list
    const defaultList: TokenList = {
      name: 'DEX Aggregator Default List',
      version: { major: 1, minor: 0, patch: 0 },
      tokens: this.tokensService.getAllTokens(),
      timestamp: new Date().toISOString(),
      keywords: ['default', 'verified'],
    };

    this.lists.set('default', defaultList);
    this.logger.log('Initialized default token list');
  }

  getList(name: string): TokenList | null {
    return this.lists.get(name) || null;
  }

  getAllLists(): TokenList[] {
    return Array.from(this.lists.values());
  }

  addList(name: string, list: TokenList): void {
    this.lists.set(name, list);
    this.logger.log(`Added token list: ${name}`);
  }

  /**
   * Import token list from URL (Uniswap token list format)
   */
  async importFromUrl(url: string): Promise<TokenList> {
    // TODO: Implement actual HTTP fetch
    this.logger.log(`Importing token list from ${url}`);

    throw new Error('Not implemented - would fetch from URL');
  }

  /**
   * Merge multiple token lists
   */
  mergeLists(listNames: string[]): TokenList {
    const tokens = new Map<string, Token>();

    for (const name of listNames) {
      const list = this.lists.get(name);
      if (list) {
        list.tokens.forEach((token) => {
          const key = `${token.chainId}:${token.address.toLowerCase()}`;
          tokens.set(key, token);
        });
      }
    }

    return {
      name: 'Merged List',
      version: { major: 1, minor: 0, patch: 0 },
      tokens: Array.from(tokens.values()),
      timestamp: new Date().toISOString(),
    };
  }

  /**
   * Filter tokens by criteria
   */
  filterTokens(
    chainId?: number,
    verified?: boolean,
    tags?: string[],
  ): Token[] {
    let tokens = this.tokensService.getAllTokens(chainId);

    if (verified !== undefined) {
      tokens = tokens.filter((t) => t.verified === verified);
    }

    if (tags && tags.length > 0) {
      tokens = tokens.filter((t) =>
        tags.some((tag) => t.tags?.includes(tag)),
      );
    }

    return tokens;
  }
}
