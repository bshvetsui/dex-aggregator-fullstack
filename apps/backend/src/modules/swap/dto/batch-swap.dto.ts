import { IsArray, IsNotEmpty, IsString, IsNumber, IsOptional, ValidateNested } from 'class-validator';
import { Type } from 'class-transformer';

class SwapOperation {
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
  slippage?: number;
}

export class BatchSwapDto {
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => SwapOperation)
  operations: SwapOperation[];

  @IsString()
  @IsNotEmpty()
  userAddress: string;

  @IsNumber()
  @IsOptional()
  chainId?: number;

  @IsOptional()
  useMevProtection?: boolean;
}
