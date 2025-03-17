import { Injectable, Logger } from '@nestjs/common';
import { OnEvent } from '@nestjs/event-emitter';
import { NotificationsService } from '../notifications/notifications.service';

interface AlertTriggeredEvent {
  alertId: string;
  userId: string;
  tokenAddress: string;
  chainId: number;
  condition: string;
  targetPrice?: number;
  currentPrice: number;
  triggeredAt: Date;
}

@Injectable()
export class AlertNotificationListener {
  private readonly logger = new Logger(AlertNotificationListener.name);

  constructor(private readonly notificationsService: NotificationsService) {}

  @OnEvent('alert.triggered')
  async handleAlertTriggered(event: AlertTriggeredEvent) {
    this.logger.log(`Handling alert triggered event for alert ${event.alertId}`);

    try {
      let message = '';

      switch (event.condition) {
        case 'above':
          message = `Price alert: ${event.tokenAddress} is now $${event.currentPrice.toFixed(4)}, above your target of $${event.targetPrice?.toFixed(4)}`;
          break;
        case 'below':
          message = `Price alert: ${event.tokenAddress} is now $${event.currentPrice.toFixed(4)}, below your target of $${event.targetPrice?.toFixed(4)}`;
          break;
        case 'percent_change':
          message = `Price alert: ${event.tokenAddress} has reached $${event.currentPrice.toFixed(4)}`;
          break;
      }

      // Send notification to user
      await this.notificationsService.sendNotification({
        userId: event.userId,
        type: 'price_alert',
        title: 'Price Alert Triggered',
        message,
        data: {
          alertId: event.alertId,
          tokenAddress: event.tokenAddress,
          chainId: event.chainId,
          currentPrice: event.currentPrice,
          triggeredAt: event.triggeredAt,
        },
      });

      this.logger.log(
        `Notification sent for alert ${event.alertId} to user ${event.userId}`,
      );
    } catch (error) {
      this.logger.error(
        `Error sending notification for alert ${event.alertId}: ${error.message}`,
      );
    }
  }
}
