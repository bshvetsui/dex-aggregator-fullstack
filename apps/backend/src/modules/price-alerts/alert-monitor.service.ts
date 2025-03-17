import { Injectable, Logger } from '@nestjs/common';
import { Cron, CronExpression } from '@nestjs/schedule';
import { PriceAlertsService } from './price-alerts.service';
import { DexAggregatorService } from '../dex/dex-aggregator.service';

@Injectable()
export class AlertMonitorService {
  private readonly logger = new Logger(AlertMonitorService.name);
  private isChecking = false;

  constructor(
    private readonly alertsService: PriceAlertsService,
    private readonly dexAggregator: DexAggregatorService,
  ) {}

  @Cron(CronExpression.EVERY_MINUTE)
  async checkAlerts() {
    if (this.isChecking) {
      this.logger.debug('Previous alert check still running, skipping...');
      return;
    }

    this.isChecking = true;

    try {
      const activeAlerts = await this.alertsService.getActiveAlerts();

      if (activeAlerts.length === 0) {
        this.logger.debug('No active alerts to check');
        return;
      }

      this.logger.log(`Checking ${activeAlerts.length} active alerts`);

      // Group alerts by token to minimize API calls
      const alertsByToken = new Map<string, typeof activeAlerts>();

      for (const alert of activeAlerts) {
        const key = `${alert.chainId}:${alert.tokenAddress}`;
        if (!alertsByToken.has(key)) {
          alertsByToken.set(key, []);
        }
        alertsByToken.get(key)!.push(alert);
      }

      // Check each token's price once and evaluate all its alerts
      const checkPromises = Array.from(alertsByToken.entries()).map(
        async ([key, alerts]) => {
          const [chainId, tokenAddress] = key.split(':');
          const chainIdNum = parseInt(chainId, 10);

          try {
            // Get current price by requesting a quote
            // Using a small amount just to get the rate
            const quote = await this.dexAggregator.getBestQuote({
              fromToken: tokenAddress,
              toToken: '0x0000000000000000000000000000000000000000', // ETH
              amount: '1000000000000000000', // 1 token (assuming 18 decimals)
              chainId: chainIdNum,
            });

            if (!quote) {
              this.logger.warn(
                `No quote available for ${tokenAddress} on chain ${chainIdNum}`,
              );
              return;
            }

            // Calculate price from quote
            const currentPrice = parseFloat(quote.toAmount) / 1e18;

            // Check all alerts for this token
            for (const alert of alerts) {
              await this.alertsService.checkAlert(alert, currentPrice);
            }
          } catch (error) {
            this.logger.error(
              `Error checking price for ${tokenAddress}: ${error.message}`,
            );
          }
        },
      );

      await Promise.all(checkPromises);

      this.logger.log('Alert check completed');
    } catch (error) {
      this.logger.error(`Error in alert monitoring: ${error.message}`);
    } finally {
      this.isChecking = false;
    }
  }

  async checkAlertForToken(
    tokenAddress: string,
    chainId: number,
    currentPrice: number,
  ): Promise<void> {
    const alerts = await this.alertsService.getAlertsForToken(
      tokenAddress,
      chainId,
    );

    for (const alert of alerts) {
      await this.alertsService.checkAlert(alert, currentPrice);
    }
  }
}
