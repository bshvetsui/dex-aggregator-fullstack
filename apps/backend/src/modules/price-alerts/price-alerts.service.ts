import { Injectable, Logger, NotFoundException } from '@nestjs/common';
import { EventEmitter2 } from '@nestjs/event-emitter';
import { v4 as uuidv4 } from 'uuid';

export enum AlertCondition {
  ABOVE = 'above',
  BELOW = 'below',
  PERCENT_CHANGE = 'percent_change',
}

export enum AlertStatus {
  ACTIVE = 'active',
  TRIGGERED = 'triggered',
  EXPIRED = 'expired',
  CANCELLED = 'cancelled',
}

export interface PriceAlert {
  id: string;
  userId: string;
  tokenAddress: string;
  chainId: number;
  condition: AlertCondition;
  targetPrice?: number;
  percentChange?: number;
  basePrice?: number;
  status: AlertStatus;
  notificationSent: boolean;
  createdAt: Date;
  triggeredAt?: Date;
  expiresAt?: Date;
  metadata?: Record<string, any>;
}

export interface CreateAlertDto {
  userId: string;
  tokenAddress: string;
  chainId: number;
  condition: AlertCondition;
  targetPrice?: number;
  percentChange?: number;
  expiresAt?: Date;
}

@Injectable()
export class PriceAlertsService {
  private readonly logger = new Logger(PriceAlertsService.name);
  private alerts: Map<string, PriceAlert> = new Map();

  constructor(private eventEmitter: EventEmitter2) {}

  async createAlert(dto: CreateAlertDto): Promise<PriceAlert> {
    const alert: PriceAlert = {
      id: uuidv4(),
      userId: dto.userId,
      tokenAddress: dto.tokenAddress.toLowerCase(),
      chainId: dto.chainId,
      condition: dto.condition,
      targetPrice: dto.targetPrice,
      percentChange: dto.percentChange,
      status: AlertStatus.ACTIVE,
      notificationSent: false,
      createdAt: new Date(),
      expiresAt: dto.expiresAt,
    };

    // For percent change alerts, we need to store base price when checking
    if (dto.condition === AlertCondition.PERCENT_CHANGE) {
      alert.basePrice = 0; // Will be set on first price check
    }

    this.alerts.set(alert.id, alert);
    this.logger.log(
      `Created price alert ${alert.id} for ${dto.tokenAddress} on chain ${dto.chainId}`,
    );

    return alert;
  }

  async getAlert(id: string): Promise<PriceAlert> {
    const alert = this.alerts.get(id);
    if (!alert) {
      throw new NotFoundException(`Alert with id ${id} not found`);
    }
    return alert;
  }

  async getUserAlerts(userId: string): Promise<PriceAlert[]> {
    return Array.from(this.alerts.values()).filter(
      (alert) => alert.userId === userId,
    );
  }

  async getActiveAlerts(): Promise<PriceAlert[]> {
    const now = new Date();
    return Array.from(this.alerts.values()).filter((alert) => {
      if (alert.status !== AlertStatus.ACTIVE) return false;
      if (alert.expiresAt && alert.expiresAt < now) {
        // Mark as expired
        alert.status = AlertStatus.EXPIRED;
        return false;
      }
      return true;
    });
  }

  async cancelAlert(id: string): Promise<PriceAlert> {
    const alert = await this.getAlert(id);
    alert.status = AlertStatus.CANCELLED;
    this.logger.log(`Cancelled alert ${id}`);
    return alert;
  }

  async triggerAlert(id: string, currentPrice: number): Promise<void> {
    const alert = this.alerts.get(id);
    if (!alert || alert.status !== AlertStatus.ACTIVE) return;

    alert.status = AlertStatus.TRIGGERED;
    alert.triggeredAt = new Date();

    // Emit event for notification
    this.eventEmitter.emit('alert.triggered', {
      alertId: alert.id,
      userId: alert.userId,
      tokenAddress: alert.tokenAddress,
      chainId: alert.chainId,
      condition: alert.condition,
      targetPrice: alert.targetPrice,
      currentPrice,
      triggeredAt: alert.triggeredAt,
    });

    this.logger.log(
      `Alert ${id} triggered - ${alert.tokenAddress} reached ${currentPrice}`,
    );
  }

  async checkAlert(alert: PriceAlert, currentPrice: number): Promise<boolean> {
    if (alert.status !== AlertStatus.ACTIVE) return false;

    // Check expiration
    if (alert.expiresAt && alert.expiresAt < new Date()) {
      alert.status = AlertStatus.EXPIRED;
      return false;
    }

    let shouldTrigger = false;

    switch (alert.condition) {
      case AlertCondition.ABOVE:
        if (alert.targetPrice && currentPrice >= alert.targetPrice) {
          shouldTrigger = true;
        }
        break;

      case AlertCondition.BELOW:
        if (alert.targetPrice && currentPrice <= alert.targetPrice) {
          shouldTrigger = true;
        }
        break;

      case AlertCondition.PERCENT_CHANGE:
        if (!alert.basePrice) {
          // Set base price on first check
          alert.basePrice = currentPrice;
        } else if (alert.percentChange) {
          const change =
            ((currentPrice - alert.basePrice) / alert.basePrice) * 100;
          if (Math.abs(change) >= Math.abs(alert.percentChange)) {
            shouldTrigger = true;
          }
        }
        break;
    }

    if (shouldTrigger) {
      await this.triggerAlert(alert.id, currentPrice);
      return true;
    }

    return false;
  }

  async deleteAlert(id: string): Promise<void> {
    const alert = await this.getAlert(id);
    this.alerts.delete(id);
    this.logger.log(`Deleted alert ${id}`);
  }

  async getAlertsForToken(
    tokenAddress: string,
    chainId: number,
  ): Promise<PriceAlert[]> {
    return Array.from(this.alerts.values()).filter(
      (alert) =>
        alert.tokenAddress.toLowerCase() === tokenAddress.toLowerCase() &&
        alert.chainId === chainId &&
        alert.status === AlertStatus.ACTIVE,
    );
  }
}
