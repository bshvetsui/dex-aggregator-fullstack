import { IsString, IsNotEmpty, IsNumber, IsOptional } from 'class-validator';

export class CreateLimitOrderDto {
  @IsString()
  @IsNotEmpty()
  userAddress: string;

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
  targetPrice: string; // Price in terms of toToken per fromToken

  @IsNumber()
  @IsOptional()
  chainId?: number;

  @IsNumber()
  @IsOptional()
  expiresInDays?: number; // How many days until order expires

  @IsNumber()
  @IsOptional()
  slippage?: number;
}
