import { Injectable, Logger } from '@nestjs/common';

export interface SwapTransaction {
  id: string;
  userAddress: string;
  fromToken: string;
  toToken: string;
  fromAmount: string;
  toAmount: string;
  chainId: number;
  dexName: string;
  txHash: string;
  status: 'pending' | 'confirmed' | 'failed';
  timestamp: Date;
  gasUsed?: string;
  mevProtected: boolean;
}

@Injectable()
export class SwapHistoryService {
  private readonly logger = new Logger(SwapHistoryService.name);
  private transactions: Map<string, SwapTransaction> = new Map();

  async recordTransaction(tx: Omit<SwapTransaction, 'id' | 'timestamp'>) {
    const id = this.generateTxId();
    const transaction: SwapTransaction = {
      ...tx,
      id,
      timestamp: new Date(),
    };

    // Store in memory (would be database in production)
    this.transactions.set(id, transaction);

    this.logger.log(`Transaction recorded: ${id}`);
    return transaction;
  }

  async getUserHistory(
    userAddress: string,
    limit: number = 50,
  ): Promise<SwapTransaction[]> {
    const userTxs = Array.from(this.transactions.values())
      .filter(
        (tx) => tx.userAddress.toLowerCase() === userAddress.toLowerCase(),
      )
      .sort((a, b) => b.timestamp.getTime() - a.timestamp.getTime())
      .slice(0, limit);

    return userTxs;
  }

  async getTransaction(id: string): Promise<SwapTransaction | null> {
    return this.transactions.get(id) || null;
  }

  async updateTransactionStatus(
    id: string,
    status: SwapTransaction['status'],
    txHash?: string,
  ) {
    const tx = this.transactions.get(id);
    if (!tx) {
      throw new Error(`Transaction ${id} not found`);
    }

    tx.status = status;
    if (txHash) {
      tx.txHash = txHash;
    }

    this.transactions.set(id, tx);
    return tx;
  }

  async getStats(userAddress: string) {
    const userTxs = await this.getUserHistory(userAddress, 1000);

    return {
      totalSwaps: userTxs.length,
      successfulSwaps: userTxs.filter((tx) => tx.status === 'confirmed').length,
      failedSwaps: userTxs.filter((tx) => tx.status === 'failed').length,
      totalVolume: this.calculateTotalVolume(userTxs),
      favoriteTokens: this.getFavoriteTokens(userTxs),
      favoriteDexes: this.getFavoriteDexes(userTxs),
    };
  }

  private calculateTotalVolume(txs: SwapTransaction[]): number {
    return txs.reduce((sum, tx) => {
      return sum + parseFloat(tx.fromAmount || '0');
    }, 0);
  }

  private getFavoriteTokens(txs: SwapTransaction[]): string[] {
    const tokenCount = new Map<string, number>();

    txs.forEach((tx) => {
      tokenCount.set(tx.fromToken, (tokenCount.get(tx.fromToken) || 0) + 1);
      tokenCount.set(tx.toToken, (tokenCount.get(tx.toToken) || 0) + 1);
    });

    return Array.from(tokenCount.entries())
      .sort((a, b) => b[1] - a[1])
      .slice(0, 5)
      .map(([token]) => token);
  }

  private getFavoriteDexes(txs: SwapTransaction[]): string[] {
    const dexCount = new Map<string, number>();

    txs.forEach((tx) => {
      dexCount.set(tx.dexName, (dexCount.get(tx.dexName) || 0) + 1);
    });

    return Array.from(dexCount.entries())
      .sort((a, b) => b[1] - a[1])
      .slice(0, 3)
      .map(([dex]) => dex);
  }

  private generateTxId(): string {
    return `tx_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
  }
}
