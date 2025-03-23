import { Controller, Post, Body, Get, Query } from '@nestjs/common';
import {
  SimulationService,
  SimulateSwapDto,
  SimulationResult,
} from './simulation.service';

@Controller('simulation')
export class SimulationController {
  constructor(private readonly simulationService: SimulationService) {}

  @Post('swap')
  async simulateSwap(@Body() dto: SimulateSwapDto): Promise<SimulationResult> {
    return this.simulationService.simulateSwap(dto);
  }

  @Post('batch')
  async simulateBatchSwap(
    @Body() dto: { swaps: SimulateSwapDto[] },
  ): Promise<SimulationResult[]> {
    return this.simulationService.simulateBatchSwap(dto.swaps);
  }

  @Get('gas-estimate')
  async estimateGas(
    @Query('fromToken') fromToken: string,
    @Query('toToken') toToken: string,
    @Query('chainId') chainId: string,
  ): Promise<{
    gasUnits: number;
    gasPriceGwei: number;
    totalCostEth: string;
    totalCostUsd: string;
  }> {
    const chainIdNum = parseInt(chainId, 10) || 1;
    return this.simulationService.estimateGasCost(
      fromToken,
      toToken,
      chainIdNum,
    );
  }
}
