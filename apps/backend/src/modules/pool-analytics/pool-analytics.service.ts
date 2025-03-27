import { Injectable, Logger } from '@nestjs/common';
import { Cron, CronExpression } from '@nestjs/schedule';

export interface PoolInfo {
  address: string;
  token0: string;
  token1: string;
  token0Symbol: string;
  token1Symbol: string;
  dex: string;
  chainId: number;
  reserve0: string;
  reserve1: string;
  totalLiquidityUsd: number;
  volume24h: number;
  volume7d: number;
  fees24h: number;
  apy: number;
  priceChange24h: number;
  lastUpdated: Date;
}

export interface PoolAnalytics {
  poolAddress: string;
  timeframe: '24h' | '7d' | '30d';
  volumeChange: number;
  liquidityChange: number;
  priceChange: number;
  feesGenerated: number;
  transactions: number;
  uniqueUsers: number;
  impermanentLoss: number;
}

@Injectable()
export class PoolAnalyticsService {
  private readonly logger = new Logger(PoolAnalyticsService.name);
  private pools: Map<string, PoolInfo> = new Map();
  private analytics: Map<string, PoolAnalytics[]> = new Map();

  constructor() {
    this.initializeDefaultPools();
  }

  private initializeDefaultPools() {
    // Add some popular pools for demonstration
    const defaultPools: PoolInfo[] = [
      {
        address: '0x88e6a0c2ddd26feeb64f039a2c41296fcb3f5640',
        token0: '0x0000000000000000000000000000000000000000',
        token1: '0xa0b86991c6218b36c1d19d4a2e9eb0ce3606eb48',
        token0Symbol: 'ETH',
        token1Symbol: 'USDC',
        dex: 'uniswap-v3',
        chainId: 1,
        reserve0: '50000000000000000000000',
        reserve1: '150000000000000',
        totalLiquidityUsd: 300000000,
        volume24h: 150000000,
        volume7d: 900000000,
        fees24h: 450000,
        apy: 28.5,
        priceChange24h: 1.2,
        lastUpdated: new Date(),
      },
      {
        address: '0x4e68ccd3e89f51c3074ca5072bbac773960dfa36',
        token0: '0x0000000000000000000000000000000000000000',
        token1: '0xdac17f958d2ee523a2206206994597c13d831ec7',
        token0Symbol: 'ETH',
        token1Symbol: 'USDT',
        dex: 'uniswap-v3',
        chainId: 1,
        reserve0: '40000000000000000000000',
        reserve1: '120000000000000',
        totalLiquidityUsd: 240000000,
        volume24h: 120000000,
        volume7d: 720000000,
        fees24h: 360000,
        apy: 25.2,
        priceChange24h: 0.8,
        lastUpdated: new Date(),
      },
    ];

    defaultPools.forEach((pool) => {
      const key = this.getPoolKey(pool.address, pool.chainId);
      this.pools.set(key, pool);
    });

    this.logger.log(`Initialized ${defaultPools.length} default pools`);
  }

  @Cron(CronExpression.EVERY_5_MINUTES)
  async updatePoolMetrics() {
    this.logger.debug('Updating pool metrics...');

    // In production, this would fetch real data from blockchain/subgraph
    for (const [key, pool] of this.pools.entries()) {
      // Mock update - in reality would query DEX contracts
      pool.lastUpdated = new Date();

      // Simulate volume changes
      pool.volume24h *= 1 + (Math.random() - 0.5) * 0.1;
      pool.fees24h = pool.volume24h * 0.003; // 0.3% fee
      pool.apy = (pool.fees24h * 365 * 100) / pool.totalLiquidityUsd;
    }

    this.logger.debug(`Updated ${this.pools.size} pools`);
  }

  async getPool(
    poolAddress: string,
    chainId: number,
  ): Promise<PoolInfo | null> {
    const key = this.getPoolKey(poolAddress, chainId);
    return this.pools.get(key) || null;
  }

  async getTopPoolsByVolume(
    chainId?: number,
    limit: number = 10,
  ): Promise<PoolInfo[]> {
    let pools = Array.from(this.pools.values());

    if (chainId) {
      pools = pools.filter((p) => p.chainId === chainId);
    }

    return pools
      .sort((a, b) => b.volume24h - a.volume24h)
      .slice(0, limit);
  }

  async getTopPoolsByLiquidity(
    chainId?: number,
    limit: number = 10,
  ): Promise<PoolInfo[]> {
    let pools = Array.from(this.pools.values());

    if (chainId) {
      pools = pools.filter((p) => p.chainId === chainId);
    }

    return pools
      .sort((a, b) => b.totalLiquidityUsd - a.totalLiquidityUsd)
      .slice(0, limit);
  }

  async getTopPoolsByAPY(
    chainId?: number,
    limit: number = 10,
  ): Promise<PoolInfo[]> {
    let pools = Array.from(this.pools.values());

    if (chainId) {
      pools = pools.filter((p) => p.chainId === chainId);
    }

    return pools.sort((a, b) => b.apy - a.apy).slice(0, limit);
  }

  async getPoolAnalytics(
    poolAddress: string,
    chainId: number,
    timeframe: '24h' | '7d' | '30d' = '24h',
  ): Promise<PoolAnalytics | null> {
    const key = this.getPoolKey(poolAddress, chainId);
    const pool = this.pools.get(key);

    if (!pool) return null;

    // Mock analytics - in production would query historical data
    const analytics: PoolAnalytics = {
      poolAddress,
      timeframe,
      volumeChange: Math.random() * 50 - 10, // -10% to +40%
      liquidityChange: Math.random() * 30 - 5, // -5% to +25%
      priceChange: pool.priceChange24h,
      feesGenerated: pool.fees24h,
      transactions: Math.floor(Math.random() * 10000 + 1000),
      uniqueUsers: Math.floor(Math.random() * 1000 + 100),
      impermanentLoss: Math.random() * 3, // 0-3%
    };

    return analytics;
  }

  async searchPools(query: string, chainId?: number): Promise<PoolInfo[]> {
    const lowerQuery = query.toLowerCase();
    let pools = Array.from(this.pools.values());

    if (chainId) {
      pools = pools.filter((p) => p.chainId === chainId);
    }

    return pools.filter(
      (pool) =>
        pool.token0Symbol.toLowerCase().includes(lowerQuery) ||
        pool.token1Symbol.toLowerCase().includes(lowerQuery) ||
        pool.address.toLowerCase().includes(lowerQuery),
    );
  }

  async getPoolsForToken(
    tokenAddress: string,
    chainId: number,
  ): Promise<PoolInfo[]> {
    const lowerToken = tokenAddress.toLowerCase();

    return Array.from(this.pools.values()).filter(
      (pool) =>
        pool.chainId === chainId &&
        (pool.token0.toLowerCase() === lowerToken ||
          pool.token1.toLowerCase() === lowerToken),
    );
  }

  async getPoolStats(chainId?: number): Promise<{
    totalPools: number;
    totalLiquidityUsd: number;
    total24hVolume: number;
    total24hFees: number;
    averageAPY: number;
  }> {
    let pools = Array.from(this.pools.values());

    if (chainId) {
      pools = pools.filter((p) => p.chainId === chainId);
    }

    const totalPools = pools.length;
    const totalLiquidityUsd = pools.reduce(
      (sum, p) => sum + p.totalLiquidityUsd,
      0,
    );
    const total24hVolume = pools.reduce((sum, p) => sum + p.volume24h, 0);
    const total24hFees = pools.reduce((sum, p) => sum + p.fees24h, 0);
    const averageAPY =
      pools.reduce((sum, p) => sum + p.apy, 0) / pools.length;

    return {
      totalPools,
      totalLiquidityUsd,
      total24hVolume,
      total24hFees,
      averageAPY,
    };
  }

  private getPoolKey(poolAddress: string, chainId: number): string {
    return `${chainId}:${poolAddress.toLowerCase()}`;
  }
}
