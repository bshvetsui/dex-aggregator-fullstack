import { Injectable, Logger } from '@nestjs/common';
import { ClickHouseService } from './clickhouse.service';

@Injectable()
export class AnalyticsService {
  private readonly logger = new Logger(AnalyticsService.name);

  constructor(private readonly clickhouse: ClickHouseService) {}

  async getSwapVolume(days: number = 7) {
    const query = `
      SELECT
        toDate(timestamp) as date,
        count() as swap_count,
        sum(toFloat64OrZero(from_amount)) as total_volume,
        uniq(user_address) as unique_users
      FROM swap_events
      WHERE timestamp >= now() - INTERVAL ${days} DAY
      GROUP BY date
      ORDER BY date DESC
    `;

    return this.clickhouse.query(query);
  }

  async getPopularPairs(limit: number = 10) {
    const query = `
      SELECT
        concat(from_token, '/', to_token) as pair,
        count() as swap_count,
        sum(toFloat64OrZero(from_amount)) as total_volume
      FROM swap_events
      WHERE timestamp >= now() - INTERVAL 30 DAY
      GROUP BY from_token, to_token
      ORDER BY swap_count DESC
      LIMIT ${limit}
    `;

    return this.clickhouse.query(query);
  }

  async getDexStats(days: number = 7) {
    const query = `
      SELECT
        dex_name,
        count() as swap_count,
        sum(toFloat64OrZero(from_amount)) as total_volume,
        avg(toFloat64OrZero(gas_used)) as avg_gas
      FROM swap_events
      WHERE timestamp >= now() - INTERVAL ${days} DAY
      GROUP BY dex_name
      ORDER BY swap_count DESC
    `;

    return this.clickhouse.query(query);
  }

  async getMevProtectionStats(days: number = 7) {
    const query = `
      SELECT
        toDate(timestamp) as date,
        countIf(mev_protected = 1) as protected_swaps,
        countIf(mev_protected = 0) as unprotected_swaps,
        (protected_swaps / (protected_swaps + unprotected_swaps)) * 100 as protection_rate
      FROM swap_events
      WHERE timestamp >= now() - INTERVAL ${days} DAY
      GROUP BY date
      ORDER BY date DESC
    `;

    return this.clickhouse.query(query);
  }

  async getUserActivity(userAddress: string) {
    const query = `
      SELECT
        count() as total_swaps,
        sum(toFloat64OrZero(from_amount)) as total_volume,
        min(timestamp) as first_swap,
        max(timestamp) as last_swap
      FROM swap_events
      WHERE user_address = '${userAddress}'
    `;

    return this.clickhouse.query(query);
  }

  async getBridgeStats(days: number = 7) {
    const query = `
      SELECT
        bridge_name,
        from_chain_id,
        to_chain_id,
        count() as bridge_count,
        sum(toFloat64OrZero(amount)) as total_volume
      FROM bridge_events
      WHERE timestamp >= now() - INTERVAL ${days} DAY
      GROUP BY bridge_name, from_chain_id, to_chain_id
      ORDER BY bridge_count DESC
    `;

    return this.clickhouse.query(query);
  }
}
