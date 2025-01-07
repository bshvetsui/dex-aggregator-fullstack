import { Injectable, Logger } from '@nestjs/common';
import { IDexProvider, QuoteParams, SwapQuote } from '../interfaces/dex-provider.interface';
import { UniswapV2Service } from './uniswap-v2.service';
import { UniswapV3Service } from './uniswap-v3.service';
import { SushiswapService } from './sushiswap.service';
import { PancakeswapService } from './pancakeswap.service';
import { OneInchService } from './1inch.service';
import { ParaswapService } from './paraswap.service';
import { ZeroXService } from './0x.service';
import { CowProtocolService } from './cow-protocol.service';
import { BalancerService } from './balancer.service';

@Injectable()
export class DexAggregatorService {
  private readonly logger = new Logger(DexAggregatorService.name);
  private readonly providers: IDexProvider[];

  constructor(
    private readonly uniswapV2Service: UniswapV2Service,
    private readonly uniswapV3Service: UniswapV3Service,
    private readonly sushiswapService: SushiswapService,
    private readonly pancakeswapService: PancakeswapService,
    private readonly oneInchService: OneInchService,
    private readonly paraswapService: ParaswapService,
    private readonly zeroXService: ZeroXService,
    private readonly cowProtocolService: CowProtocolService,
    private readonly balancerService: BalancerService,
  ) {
    this.providers = [
      uniswapV2Service,
      uniswapV3Service,
      sushiswapService,
      pancakeswapService,
      oneInchService,
      paraswapService,
      zeroXService,
      cowProtocolService,
      balancerService,
    ];
  }

  /**
   * Aggregates quotes from all supported DEXes and returns the best one
   */
  async getBestQuote(params: QuoteParams): Promise<SwapQuote> {
    this.logger.debug(`Getting quotes for ${params.fromToken} -> ${params.toToken} on chain ${params.chainId}`);

    // Filter providers that support this chain
    const supportedProviders = this.providers.filter(provider =>
      provider.isSupported(params.chainId)
    );

    if (supportedProviders.length === 0) {
      throw new Error(`No DEX providers support chain ${params.chainId}`);
    }

    // Fetch quotes from all providers in parallel
    const quotePromises = supportedProviders.map(async (provider) => {
      try {
        return await provider.getQuote(params);
      } catch (error) {
        this.logger.warn(`Failed to get quote from ${provider.name}: ${error.message}`);
        return null;
      }
    });

    const quotes = (await Promise.all(quotePromises)).filter(
      (quote): quote is SwapQuote => quote !== null
    );

    if (quotes.length === 0) {
      throw new Error('Failed to get quotes from any DEX provider');
    }

    // Sort by output amount (descending) to find best quote
    quotes.sort((a, b) => {
      const amountA = BigInt(a.toAmount);
      const amountB = BigInt(b.toAmount);
      return amountA > amountB ? -1 : amountA < amountB ? 1 : 0;
    });

    const bestQuote = quotes[0];
    this.logger.debug(`Best quote from ${bestQuote.dexName}: ${bestQuote.toAmount}`);

    return bestQuote;
  }

  /**
   * Gets quotes from all supported DEXes for comparison
   */
  async getAllQuotes(params: QuoteParams): Promise<SwapQuote[]> {
    const supportedProviders = this.providers.filter(provider =>
      provider.isSupported(params.chainId)
    );

    const quotePromises = supportedProviders.map(async (provider) => {
      try {
        return await provider.getQuote(params);
      } catch (error) {
        this.logger.warn(`Failed to get quote from ${provider.name}: ${error.message}`);
        return null;
      }
    });

    const quotes = (await Promise.all(quotePromises)).filter(
      (quote): quote is SwapQuote => quote !== null
    );

    // Sort by output amount (descending)
    quotes.sort((a, b) => {
      const amountA = BigInt(a.toAmount);
      const amountB = BigInt(b.toAmount);
      return amountA > amountB ? -1 : amountA < amountB ? 1 : 0;
    });

    return quotes;
  }
}
