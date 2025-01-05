import { IsString, IsNotEmpty, IsNumber, IsOptional } from 'class-validator';

export class GetQuoteDto {
  @IsString()
  @IsNotEmpty()
  fromToken: string;

  @IsString()
  @IsNotEmpty()
  toToken: string;

  @IsString()
  @IsNotEmpty()
  fromAmount: string;

  @IsNumber()
  @IsOptional()
  chainId?: number;

  @IsNumber()
  @IsOptional()
  slippage?: number;
}
