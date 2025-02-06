import { Injectable, Logger } from '@nestjs/common';
import { OnEvent } from '@nestjs/event-emitter';
import { NotificationsGateway } from './notifications.gateway';

export interface Notification {
  id: string;
  userId: string;
  type: 'swap' | 'limit_order' | 'price_alert' | 'bridge';
  title: string;
  message: string;
  timestamp: Date;
  read: boolean;
  data?: any;
}

@Injectable()
export class NotificationsService {
  private readonly logger = new Logger(NotificationsService.name);
  private notifications: Map<string, Notification[]> = new Map();

  constructor(private readonly gateway: NotificationsGateway) {}

  @OnEvent('swap.executed')
  handleSwapExecuted(payload: any) {
    this.createNotification({
      userId: payload.userAddress,
      type: 'swap',
      title: 'Swap Executed',
      message: `Successfully swapped ${payload.fromAmount} ${payload.fromToken} to ${payload.toAmount} ${payload.toToken}`,
      data: payload,
    });
  }

  @OnEvent('limit_order.filled')
  handleLimitOrderFilled(payload: any) {
    this.createNotification({
      userId: payload.userAddress,
      type: 'limit_order',
      title: 'Limit Order Filled',
      message: `Your limit order has been filled at target price`,
      data: payload,
    });
  }

  @OnEvent('price_alert.triggered')
  handlePriceAlert(payload: any) {
    this.createNotification({
      userId: payload.userAddress,
      type: 'price_alert',
      title: 'Price Alert',
      message: `${payload.token} reached ${payload.targetPrice}`,
      data: payload,
    });
  }

  createNotification(params: Omit<Notification, 'id' | 'timestamp' | 'read'>) {
    const notification: Notification = {
      ...params,
      id: this.generateId(),
      timestamp: new Date(),
      read: false,
    };

    const userNotifs = this.notifications.get(params.userId) || [];
    userNotifs.unshift(notification);
    this.notifications.set(params.userId, userNotifs);

    // Send real-time notification via WebSocket
    this.gateway.sendNotification(params.userId, notification);

    this.logger.debug(`Notification created for user ${params.userId}`);
    return notification;
  }

  getUserNotifications(userId: string, limit: number = 50): Notification[] {
    const notifs = this.notifications.get(userId) || [];
    return notifs.slice(0, limit);
  }

  markAsRead(userId: string, notificationId: string): void {
    const notifs = this.notifications.get(userId) || [];
    const notif = notifs.find((n) => n.id === notificationId);
    if (notif) {
      notif.read = true;
    }
  }

  markAllAsRead(userId: string): void {
    const notifs = this.notifications.get(userId) || [];
    notifs.forEach((n) => (n.read = true));
  }

  getUnreadCount(userId: string): number {
    const notifs = this.notifications.get(userId) || [];
    return notifs.filter((n) => !n.read).length;
  }

  private generateId(): string {
    return `notif_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
  }
}
