import { Injectable, Logger } from '@nestjs/common';
import {
  IBridgeProvider,
  BridgeQuoteParams,
  BridgeQuote,
} from '../interfaces/bridge-provider.interface';
import { SocketService } from './socket.service';
import { AcrossService } from './across.service';
import { StargateBridgeService } from './stargate.service';
import { LayerZeroService } from './layerzero.service';

@Injectable()
export class BridgeAggregatorService {
  private readonly logger = new Logger(BridgeAggregatorService.name);
  private readonly providers: IBridgeProvider[];

  constructor(
    private readonly socketService: SocketService,
    private readonly acrossService: AcrossService,
    private readonly stargateService: StargateBridgeService,
    private readonly layerZeroService: LayerZeroService,
  ) {
    this.providers = [
      socketService,
      acrossService,
      stargateService,
      layerZeroService,
    ];
  }

  /**
   * Gets the best bridge quote by comparing all available providers
   */
  async getBestBridgeQuote(params: BridgeQuoteParams): Promise<BridgeQuote> {
    this.logger.debug(
      `Finding best bridge route from chain ${params.fromChainId} to ${params.toChainId}`,
    );

    // Filter providers that support this route
    const supportedProviders = this.providers.filter((provider) =>
      provider.supportsRoute(params.fromChainId, params.toChainId),
    );

    if (supportedProviders.length === 0) {
      throw new Error(
        `No bridge provider supports route from chain ${params.fromChainId} to ${params.toChainId}`,
      );
    }

    // Fetch quotes from all providers in parallel
    const quotePromises = supportedProviders.map(async (provider) => {
      try {
        return await provider.getQuote(params);
      } catch (error) {
        this.logger.warn(
          `Failed to get bridge quote from ${provider.name}: ${error.message}`,
        );
        return null;
      }
    });

    const quotes = (await Promise.all(quotePromises)).filter(
      (quote): quote is BridgeQuote => quote !== null,
    );

    if (quotes.length === 0) {
      throw new Error('Failed to get quotes from any bridge provider');
    }

    // Sort by net amount received (toAmount - fees)
    quotes.sort((a, b) => {
      const netA = BigInt(a.toAmount) - BigInt(a.fees.totalFee);
      const netB = BigInt(b.toAmount) - BigInt(b.fees.totalFee);
      return netA > netB ? -1 : netA < netB ? 1 : 0;
    });

    const bestQuote = quotes[0];
    this.logger.debug(
      `Best bridge quote from ${bestQuote.bridgeName}: ${bestQuote.toAmount} (${bestQuote.estimatedTime}s)`,
    );

    return bestQuote;
  }

  /**
   * Gets all available bridge quotes for comparison
   */
  async getAllBridgeQuotes(params: BridgeQuoteParams): Promise<BridgeQuote[]> {
    const supportedProviders = this.providers.filter((provider) =>
      provider.supportsRoute(params.fromChainId, params.toChainId),
    );

    const quotePromises = supportedProviders.map(async (provider) => {
      try {
        return await provider.getQuote(params);
      } catch (error) {
        this.logger.warn(
          `Failed to get bridge quote from ${provider.name}: ${error.message}`,
        );
        return null;
      }
    });

    const quotes = (await Promise.all(quotePromises)).filter(
      (quote): quote is BridgeQuote => quote !== null,
    );

    // Sort by net amount
    quotes.sort((a, b) => {
      const netA = BigInt(a.toAmount) - BigInt(a.fees.totalFee);
      const netB = BigInt(b.toAmount) - BigInt(b.fees.totalFee);
      return netA > netB ? -1 : netA < netB ? 1 : 0;
    });

    return quotes;
  }

  /**
   * Gets supported chain pairs for bridging
   */
  getSupportedRoutes(): Array<{ from: number; to: number }> {
    const routes = new Set<string>();

    for (const provider of this.providers) {
      const chains = provider.getSupportedChains();
      for (const from of chains) {
        for (const to of chains) {
          if (from !== to && provider.supportsRoute(from, to)) {
            routes.add(`${from}-${to}`);
          }
        }
      }
    }

    return Array.from(routes).map((route) => {
      const [from, to] = route.split('-').map(Number);
      return { from, to };
    });
  }
}
