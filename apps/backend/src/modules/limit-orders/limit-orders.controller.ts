import { Controller, Get, Post, Delete, Body, Param, Query } from '@nestjs/common';
import { LimitOrdersService } from './limit-orders.service';
import { CreateLimitOrderDto } from './dto/create-limit-order.dto';

@Controller('limit-orders')
export class LimitOrdersController {
  constructor(private readonly limitOrdersService: LimitOrdersService) {}

  @Post()
  async createOrder(@Body() dto: CreateLimitOrderDto) {
    return this.limitOrdersService.createOrder(dto);
  }

  @Get('user/:address')
  async getUserOrders(
    @Param('address') address: string,
    @Query('active') active?: string,
  ) {
    const activeOnly = active === 'true';
    return this.limitOrdersService.getUserOrders(address, activeOnly);
  }

  @Get(':orderId')
  async getOrder(@Param('orderId') orderId: string) {
    return this.limitOrdersService.getOrder(orderId);
  }

  @Delete(':orderId')
  async cancelOrder(@Param('orderId') orderId: string) {
    return this.limitOrdersService.cancelOrder(orderId);
  }

  @Get('stats/overview')
  async getOrderStats() {
    return this.limitOrdersService.getOrderStats();
  }
}
