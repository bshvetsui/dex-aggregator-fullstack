import { Injectable, Logger, OnModuleInit } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { createClient, ClickHouseClient } from '@clickhouse/client';

@Injectable()
export class ClickHouseService implements OnModuleInit {
  private readonly logger = new Logger(ClickHouseService.name);
  private client: ClickHouseClient;

  constructor(private readonly configService: ConfigService) {}

  async onModuleInit() {
    const host = this.configService.get<string>('CLICKHOUSE_HOST', 'localhost');
    const port = this.configService.get<number>('CLICKHOUSE_PORT', 8123);

    this.client = createClient({
      host: `http://${host}:${port}`,
      database: 'analytics',
    });

    await this.createTables();
  }

  async createTables() {
    // Create swap events table
    await this.client.exec({
      query: `
        CREATE TABLE IF NOT EXISTS swap_events (
          timestamp DateTime64(3),
          user_address String,
          from_token String,
          to_token String,
          from_amount String,
          to_amount String,
          dex_name String,
          chain_id UInt32,
          tx_hash String,
          gas_used String,
          mev_protected UInt8,
          event_date Date DEFAULT toDate(timestamp)
        ) ENGINE = MergeTree()
        PARTITION BY toYYYYMM(event_date)
        ORDER BY (event_date, timestamp)
      `,
    });

    // Create bridge events table
    await this.client.exec({
      query: `
        CREATE TABLE IF NOT EXISTS bridge_events (
          timestamp DateTime64(3),
          user_address String,
          from_chain_id UInt32,
          to_chain_id UInt32,
          token String,
          amount String,
          bridge_name String,
          tx_hash String,
          event_date Date DEFAULT toDate(timestamp)
        ) ENGINE = MergeTree()
        PARTITION BY toYYYYMM(event_date)
        ORDER BY (event_date, timestamp)
      `,
    });

    // Create limit order events table
    await this.client.exec({
      query: `
        CREATE TABLE IF NOT EXISTS limit_order_events (
          timestamp DateTime64(3),
          order_id String,
          user_address String,
          from_token String,
          to_token String,
          target_price String,
          status String,
          chain_id UInt32,
          event_date Date DEFAULT toDate(timestamp)
        ) ENGINE = MergeTree()
        PARTITION BY toYYYYMM(event_date)
        ORDER BY (event_date, timestamp)
      `,
    });

    this.logger.log('ClickHouse tables created/verified');
  }

  async insertSwapEvent(data: any) {
    await this.client.insert({
      table: 'swap_events',
      values: [data],
      format: 'JSONEachRow',
    });
  }

  async insertBridgeEvent(data: any) {
    await this.client.insert({
      table: 'bridge_events',
      values: [data],
      format: 'JSONEachRow',
    });
  }

  async insertLimitOrderEvent(data: any) {
    await this.client.insert({
      table: 'limit_order_events',
      values: [data],
      format: 'JSONEachRow',
    });
  }

  async query(sql: string) {
    const result = await this.client.query({
      query: sql,
      format: 'JSONEachRow',
    });

    return result.json();
  }

  getClient(): ClickHouseClient {
    return this.client;
  }
}
