import { Injectable, Logger } from '@nestjs/common';
import { EventEmitter2, OnEvent } from '@nestjs/event-emitter';

export interface PortfolioPosition {
  tokenAddress: string;
  symbol: string;
  balance: string;
  valueUsd: number;
  chainId: number;
  averageBuyPrice: number;
  totalInvested: number;
  unrealizedPnL: number;
  unrealizedPnLPercent: number;
}

export interface PortfolioSnapshot {
  userId: string;
  timestamp: Date;
  totalValueUsd: number;
  positions: PortfolioPosition[];
  dayChange: number;
  dayChangePercent: number;
}

export interface PortfolioHistory {
  userId: string;
  snapshots: PortfolioSnapshot[];
  totalReturn: number;
  totalReturnPercent: number;
  bestPerformingToken: string;
  worstPerformingToken: string;
}

export interface Transaction {
  id: string;
  userId: string;
  type: 'buy' | 'sell' | 'swap';
  tokenIn: string;
  tokenOut: string;
  amountIn: string;
  amountOut: string;
  priceUsd: number;
  timestamp: Date;
  chainId: number;
}

@Injectable()
export class PortfolioService {
  private readonly logger = new Logger(PortfolioService.name);
  private portfolios: Map<string, PortfolioSnapshot> = new Map();
  private transactions: Map<string, Transaction[]> = new Map();
  private snapshots: Map<string, PortfolioSnapshot[]> = new Map();

  constructor(private eventEmitter: EventEmitter2) {}

  @OnEvent('swap.completed')
  handleSwapCompleted(event: any) {
    this.recordTransaction({
      id: event.txHash || `tx_${Date.now()}`,
      userId: event.userId || 'default',
      type: 'swap',
      tokenIn: event.fromToken,
      tokenOut: event.toToken,
      amountIn: event.amountIn,
      amountOut: event.amountOut,
      priceUsd: 0, // Would calculate from actual price
      timestamp: new Date(),
      chainId: event.chainId,
    });
  }

  recordTransaction(tx: Transaction): void {
    if (!this.transactions.has(tx.userId)) {
      this.transactions.set(tx.userId, []);
    }

    this.transactions.get(tx.userId)!.push(tx);
    this.logger.log(`Recorded transaction ${tx.id} for user ${tx.userId}`);

    // Update portfolio positions
    this.updatePortfolioFromTransaction(tx);
  }

  private updatePortfolioFromTransaction(tx: Transaction): void {
    const portfolio = this.getOrCreatePortfolio(tx.userId);

    // Simple position tracking - in production would query blockchain
    // For now, just track the transaction
    this.logger.debug(`Updated portfolio for user ${tx.userId}`);
  }

  private getOrCreatePortfolio(userId: string): PortfolioSnapshot {
    if (!this.portfolios.has(userId)) {
      this.portfolios.set(userId, {
        userId,
        timestamp: new Date(),
        totalValueUsd: 0,
        positions: [],
        dayChange: 0,
        dayChangePercent: 0,
      });
    }
    return this.portfolios.get(userId)!;
  }

  async getPortfolio(userId: string): Promise<PortfolioSnapshot> {
    return this.getOrCreatePortfolio(userId);
  }

  async getTransactionHistory(
    userId: string,
    limit: number = 50,
  ): Promise<Transaction[]> {
    const userTxs = this.transactions.get(userId) || [];
    return userTxs.slice(-limit).reverse();
  }

  async getPortfolioHistory(
    userId: string,
    days: number = 30,
  ): Promise<PortfolioHistory> {
    const userSnapshots = this.snapshots.get(userId) || [];
    const cutoffDate = new Date();
    cutoffDate.setDate(cutoffDate.setDate() - days);

    const relevantSnapshots = userSnapshots.filter(
      (s) => s.timestamp >= cutoffDate,
    );

    // Calculate metrics
    let totalReturn = 0;
    let totalReturnPercent = 0;
    let bestPerformingToken = '';
    let worstPerformingToken = '';

    if (relevantSnapshots.length > 1) {
      const firstSnapshot = relevantSnapshots[0];
      const lastSnapshot = relevantSnapshots[relevantSnapshots.length - 1];

      totalReturn = lastSnapshot.totalValueUsd - firstSnapshot.totalValueUsd;
      totalReturnPercent =
        (totalReturn / firstSnapshot.totalValueUsd) * 100;

      // Find best/worst performing tokens
      const tokenPerformance = new Map<string, number>();

      lastSnapshot.positions.forEach((pos) => {
        tokenPerformance.set(pos.tokenAddress, pos.unrealizedPnLPercent);
      });

      let bestPnL = -Infinity;
      let worstPnL = Infinity;

      tokenPerformance.forEach((pnl, token) => {
        if (pnl > bestPnL) {
          bestPnL = pnl;
          bestPerformingToken = token;
        }
        if (pnl < worstPnL) {
          worstPnL = pnl;
          worstPerformingToken = token;
        }
      });
    }

    return {
      userId,
      snapshots: relevantSnapshots,
      totalReturn,
      totalReturnPercent,
      bestPerformingToken,
      worstPerformingToken,
    };
  }

  async takeSnapshot(userId: string): Promise<PortfolioSnapshot> {
    const portfolio = await this.getPortfolio(userId);
    const snapshot = { ...portfolio, timestamp: new Date() };

    if (!this.snapshots.has(userId)) {
      this.snapshots.set(userId, []);
    }

    this.snapshots.get(userId)!.push(snapshot);

    // Keep only last 365 snapshots (1 year if daily)
    const userSnapshots = this.snapshots.get(userId)!;
    if (userSnapshots.length > 365) {
      this.snapshots.set(userId, userSnapshots.slice(-365));
    }

    this.logger.log(`Took portfolio snapshot for user ${userId}`);

    return snapshot;
  }

  async getPerformanceMetrics(userId: string): Promise<{
    totalTrades: number;
    successRate: number;
    averageGain: number;
    averageLoss: number;
    bestTrade: Transaction | null;
    worstTrade: Transaction | null;
  }> {
    const transactions = this.transactions.get(userId) || [];

    let wins = 0;
    let losses = 0;
    let totalGain = 0;
    let totalLoss = 0;
    let bestTrade: Transaction | null = null;
    let worstTrade: Transaction | null = null;
    let bestPnL = -Infinity;
    let worstPnL = Infinity;

    // Simple P&L calculation - in production would be more sophisticated
    transactions.forEach((tx) => {
      const pnl = parseFloat(tx.amountOut) - parseFloat(tx.amountIn);

      if (pnl > 0) {
        wins++;
        totalGain += pnl;
      } else {
        losses++;
        totalLoss += Math.abs(pnl);
      }

      if (pnl > bestPnL) {
        bestPnL = pnl;
        bestTrade = tx;
      }

      if (pnl < worstPnL) {
        worstPnL = pnl;
        worstTrade = tx;
      }
    });

    const totalTrades = transactions.length;
    const successRate = totalTrades > 0 ? (wins / totalTrades) * 100 : 0;
    const averageGain = wins > 0 ? totalGain / wins : 0;
    const averageLoss = losses > 0 ? totalLoss / losses : 0;

    return {
      totalTrades,
      successRate,
      averageGain,
      averageLoss,
      bestTrade,
      worstTrade,
    };
  }
}
