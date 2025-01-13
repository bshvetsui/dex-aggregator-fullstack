import { Injectable, Logger, NotFoundException } from '@nestjs/common';
import { CreateLimitOrderDto } from './dto/create-limit-order.dto';

interface LimitOrder {
  id: string;
  userAddress: string;
  fromToken: string;
  toToken: string;
  fromAmount: string;
  targetPrice: string;
  chainId: number;
  status: 'pending' | 'filled' | 'cancelled' | 'expired';
  createdAt: Date;
  expiresAt?: Date;
  filledAt?: Date;
  cancelledAt?: Date;
  txHash?: string;
}

@Injectable()
export class LimitOrdersService {
  private readonly logger = new Logger(LimitOrdersService.name);
  private orders: Map<string, LimitOrder> = new Map();

  async createOrder(dto: CreateLimitOrderDto) {
    this.logger.log(`Creating limit order for ${dto.userAddress}`);

    const orderId = this.generateOrderId();
    const expiresAt = dto.expiresInDays
      ? new Date(Date.now() + dto.expiresInDays * 24 * 60 * 60 * 1000)
      : undefined;

    const order: LimitOrder = {
      id: orderId,
      userAddress: dto.userAddress,
      fromToken: dto.fromToken,
      toToken: dto.toToken,
      fromAmount: dto.fromAmount,
      targetPrice: dto.targetPrice,
      chainId: dto.chainId || 1,
      status: 'pending',
      createdAt: new Date(),
      expiresAt,
    };

    // TODO: Store in database instead of in-memory map
    this.orders.set(orderId, order);

    this.logger.log(`Limit order created: ${orderId}`);

    return {
      orderId,
      status: 'created',
      order,
    };
  }

  async getUserOrders(userAddress: string, activeOnly = false) {
    const userOrders = Array.from(this.orders.values()).filter(
      (order) => order.userAddress.toLowerCase() === userAddress.toLowerCase(),
    );

    if (activeOnly) {
      return userOrders.filter((order) => order.status === 'pending');
    }

    return userOrders;
  }

  async getOrder(orderId: string) {
    const order = this.orders.get(orderId);

    if (!order) {
      throw new NotFoundException(`Order ${orderId} not found`);
    }

    return order;
  }

  async cancelOrder(orderId: string) {
    const order = this.orders.get(orderId);

    if (!order) {
      throw new NotFoundException(`Order ${orderId} not found`);
    }

    if (order.status !== 'pending') {
      throw new Error(`Cannot cancel order with status: ${order.status}`);
    }

    order.status = 'cancelled';
    order.cancelledAt = new Date();

    this.orders.set(orderId, order);

    this.logger.log(`Order cancelled: ${orderId}`);

    return {
      orderId,
      status: 'cancelled',
      order,
    };
  }

  async fillOrder(orderId: string, txHash: string) {
    const order = this.orders.get(orderId);

    if (!order) {
      throw new NotFoundException(`Order ${orderId} not found`);
    }

    order.status = 'filled';
    order.filledAt = new Date();
    order.txHash = txHash;

    this.orders.set(orderId, order);

    this.logger.log(`Order filled: ${orderId}`);

    return order;
  }

  async getOrderStats() {
    const allOrders = Array.from(this.orders.values());

    return {
      total: allOrders.length,
      pending: allOrders.filter((o) => o.status === 'pending').length,
      filled: allOrders.filter((o) => o.status === 'filled').length,
      cancelled: allOrders.filter((o) => o.status === 'cancelled').length,
      expired: allOrders.filter((o) => o.status === 'expired').length,
    };
  }

  async getPendingOrders() {
    return Array.from(this.orders.values()).filter(
      (order) => order.status === 'pending',
    );
  }

  private generateOrderId(): string {
    return `order_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
  }
}
