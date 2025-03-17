import {
  Controller,
  Get,
  Post,
  Delete,
  Body,
  Param,
  Query,
  HttpCode,
  HttpStatus,
} from '@nestjs/common';
import {
  PriceAlertsService,
  CreateAlertDto,
  PriceAlert,
  AlertCondition,
} from './price-alerts.service';

export class CreateAlertRequestDto {
  userId: string;
  tokenAddress: string;
  chainId: number;
  condition: AlertCondition;
  targetPrice?: number;
  percentChange?: number;
  expiresInHours?: number;
}

@Controller('price-alerts')
export class PriceAlertsController {
  constructor(private readonly alertsService: PriceAlertsService) {}

  @Post()
  async createAlert(
    @Body() dto: CreateAlertRequestDto,
  ): Promise<PriceAlert> {
    const createDto: CreateAlertDto = {
      userId: dto.userId,
      tokenAddress: dto.tokenAddress,
      chainId: dto.chainId,
      condition: dto.condition,
      targetPrice: dto.targetPrice,
      percentChange: dto.percentChange,
    };

    if (dto.expiresInHours) {
      const expiresAt = new Date();
      expiresAt.setHours(expiresAt.getHours() + dto.expiresInHours);
      createDto.expiresAt = expiresAt;
    }

    return this.alertsService.createAlert(createDto);
  }

  @Get(':id')
  async getAlert(@Param('id') id: string): Promise<PriceAlert> {
    return this.alertsService.getAlert(id);
  }

  @Get('user/:userId')
  async getUserAlerts(@Param('userId') userId: string): Promise<PriceAlert[]> {
    return this.alertsService.getUserAlerts(userId);
  }

  @Get()
  async getActiveAlerts(): Promise<PriceAlert[]> {
    return this.alertsService.getActiveAlerts();
  }

  @Post(':id/cancel')
  @HttpCode(HttpStatus.OK)
  async cancelAlert(@Param('id') id: string): Promise<PriceAlert> {
    return this.alertsService.cancelAlert(id);
  }

  @Delete(':id')
  @HttpCode(HttpStatus.NO_CONTENT)
  async deleteAlert(@Param('id') id: string): Promise<void> {
    await this.alertsService.deleteAlert(id);
  }

  @Get('token/:address')
  async getTokenAlerts(
    @Param('address') address: string,
    @Query('chainId') chainId: string,
  ): Promise<PriceAlert[]> {
    const chainIdNum = parseInt(chainId, 10) || 1;
    return this.alertsService.getAlertsForToken(address, chainIdNum);
  }
}
