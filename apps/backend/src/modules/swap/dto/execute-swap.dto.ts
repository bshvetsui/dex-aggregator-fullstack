import { IsString, IsNotEmpty, IsBoolean, IsOptional, IsNumber } from 'class-validator';

export class ExecuteSwapDto {
  @IsString()
  @IsNotEmpty()
  fromToken: string;

  @IsString()
  @IsNotEmpty()
  toToken: string;

  @IsString()
  @IsNotEmpty()
  fromAmount: string;

  @IsString()
  @IsNotEmpty()
  userAddress: string;

  @IsNumber()
  @IsOptional()
  chainId?: number;

  @IsNumber()
  @IsOptional()
  slippage?: number;

  @IsBoolean()
  @IsOptional()
  useMevProtection?: boolean;

  @IsString()
  @IsOptional()
  dexPreference?: string;
}
