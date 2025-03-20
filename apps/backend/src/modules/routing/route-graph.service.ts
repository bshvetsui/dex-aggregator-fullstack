import { Injectable, Logger } from '@nestjs/common';
import { TokenPair } from './types';

interface GraphNode {
  token: string;
  edges: Map<string, TokenPair[]>; // target token -> pairs
}

@Injectable()
export class RouteGraphService {
  private readonly logger = new Logger(RouteGraphService.name);
  private graphs: Map<number, Map<string, GraphNode>> = new Map(); // chainId -> graph

  constructor() {
    this.initializeDefaultPairs();
  }

  private initializeDefaultPairs() {
    // Add some common pairs for Ethereum mainnet
    const commonPairs: TokenPair[] = [
      {
        token0: '0x0000000000000000000000000000000000000000', // ETH
        token1: '0xa0b86991c6218b36c1d19d4a2e9eb0ce3606eb48', // USDC
        dex: 'uniswap-v3',
        pool: '0x88e6a0c2ddd26feeb64f039a2c41296fcb3f5640',
        liquidity: '100000000000000000000000',
      },
      {
        token0: '0x0000000000000000000000000000000000000000', // ETH
        token1: '0xdac17f958d2ee523a2206206994597c13d831ec7', // USDT
        dex: 'uniswap-v3',
        pool: '0x4e68ccd3e89f51c3074ca5072bbac773960dfa36',
        liquidity: '80000000000000000000000',
      },
      {
        token0: '0xa0b86991c6218b36c1d19d4a2e9eb0ce3606eb48', // USDC
        token1: '0xdac17f958d2ee523a2206206994597c13d831ec7', // USDT
        dex: 'uniswap-v2',
        pool: '0x3041cbd36888becc7bbcbc0045e3b1f144466f5f',
        liquidity: '50000000000000000000000',
      },
      {
        token0: '0x0000000000000000000000000000000000000000', // ETH
        token1: '0x6b175474e89094c44da98b954eedeac495271d0f', // DAI
        dex: 'uniswap-v3',
        pool: '0xc2e9f25be6257c210d7adf0d4cd6e3e881ba25f8',
        liquidity: '70000000000000000000000',
      },
      {
        token0: '0xa0b86991c6218b36c1d19d4a2e9eb0ce3606eb48', // USDC
        token1: '0x6b175474e89094c44da98b954eedeac495271d0f', // DAI
        dex: 'uniswap-v2',
        pool: '0xae461ca67b15dc8dc81ce7615e0320da1a9ab8d5',
        liquidity: '60000000000000000000000',
      },
      {
        token0: '0x0000000000000000000000000000000000000000', // ETH
        token1: '0x2260fac5e5542a773aa44fbcfedf7c193bc2c599', // WBTC
        dex: 'uniswap-v3',
        pool: '0xcbcdf9626bc03e24f779434178a73a0b4bad62ed',
        liquidity: '90000000000000000000000',
      },
    ];

    for (const pair of commonPairs) {
      this.addPair(1, pair); // Ethereum mainnet
    }

    this.logger.log(`Initialized route graph with ${commonPairs.length} pairs`);
  }

  addPair(chainId: number, pair: TokenPair) {
    if (!this.graphs.has(chainId)) {
      this.graphs.set(chainId, new Map());
    }

    const graph = this.graphs.get(chainId)!;

    // Normalize addresses
    const token0 = pair.token0.toLowerCase();
    const token1 = pair.token1.toLowerCase();

    // Add edge from token0 to token1
    if (!graph.has(token0)) {
      graph.set(token0, { token: token0, edges: new Map() });
    }
    const node0 = graph.get(token0)!;
    if (!node0.edges.has(token1)) {
      node0.edges.set(token1, []);
    }
    node0.edges.get(token1)!.push(pair);

    // Add reverse edge from token1 to token0
    if (!graph.has(token1)) {
      graph.set(token1, { token: token1, edges: new Map() });
    }
    const node1 = graph.get(token1)!;
    if (!node1.edges.has(token0)) {
      node1.edges.set(token0, []);
    }
    node1.edges.get(token0)!.push(pair);
  }

  findPaths(
    chainId: number,
    fromToken: string,
    toToken: string,
    maxHops: number = 3,
  ): string[][] {
    const graph = this.graphs.get(chainId);
    if (!graph) {
      this.logger.warn(`No graph found for chain ${chainId}`);
      return [];
    }

    const from = fromToken.toLowerCase();
    const to = toToken.toLowerCase();

    if (!graph.has(from) || !graph.has(to)) {
      this.logger.warn(
        `Token ${!graph.has(from) ? from : to} not found in graph`,
      );
      return [];
    }

    const paths: string[][] = [];
    const visited = new Set<string>();

    const dfs = (current: string, target: string, path: string[], hops: number) => {
      if (hops > maxHops) return;

      if (current === target) {
        paths.push([...path, current]);
        return;
      }

      visited.add(current);
      const node = graph.get(current);

      if (node) {
        for (const [nextToken] of node.edges) {
          if (!visited.has(nextToken)) {
            dfs(nextToken, target, [...path, current], hops + 1);
          }
        }
      }

      visited.delete(current);
    };

    dfs(from, to, [], 0);

    this.logger.debug(
      `Found ${paths.length} paths from ${from} to ${to} with max ${maxHops} hops`,
    );

    return paths;
  }

  getPairsForRoute(chainId: number, tokenPath: string[]): TokenPair[][] {
    const graph = this.graphs.get(chainId);
    if (!graph) return [];

    const pairSets: TokenPair[][] = [];

    for (let i = 0; i < tokenPath.length - 1; i++) {
      const from = tokenPath[i].toLowerCase();
      const to = tokenPath[i + 1].toLowerCase();

      const node = graph.get(from);
      if (!node || !node.edges.has(to)) {
        this.logger.warn(`No pairs found for ${from} -> ${to}`);
        return [];
      }

      pairSets.push(node.edges.get(to)!);
    }

    return pairSets;
  }

  getDirectPairs(
    chainId: number,
    fromToken: string,
    toToken: string,
  ): TokenPair[] {
    const graph = this.graphs.get(chainId);
    if (!graph) return [];

    const from = fromToken.toLowerCase();
    const to = toToken.toLowerCase();

    const node = graph.get(from);
    if (!node || !node.edges.has(to)) return [];

    return node.edges.get(to)!;
  }
}
