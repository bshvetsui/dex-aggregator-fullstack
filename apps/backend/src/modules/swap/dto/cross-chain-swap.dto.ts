import { IsString, IsNotEmpty, IsNumber, IsOptional, IsBoolean } from 'class-validator';

export class CrossChainSwapDto {
  @IsNumber()
  @IsNotEmpty()
  fromChainId: number;

  @IsNumber()
  @IsNotEmpty()
  toChainId: number;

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
  slippage?: number;

  @IsBoolean()
  @IsOptional()
  preferSpeed?: boolean; // Prefer faster routes over cheaper ones
}
