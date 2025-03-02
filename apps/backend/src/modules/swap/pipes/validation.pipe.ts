import { PipeTransform, Injectable, BadRequestException } from '@nestjs/common';
import { isAddress } from 'ethers';

@Injectable()
export class AddressValidationPipe implements PipeTransform {
  transform(value: string) {
    if (!isAddress(value)) {
      throw new BadRequestException(`Invalid Ethereum address: ${value}`);
    }
    return value.toLowerCase();
  }
}

@Injectable()
export class AmountValidationPipe implements PipeTransform {
  transform(value: string) {
    const amount = parseFloat(value);

    if (isNaN(amount) || amount <= 0) {
      throw new BadRequestException('Amount must be a positive number');
    }

    if (amount > Number.MAX_SAFE_INTEGER) {
      throw new BadRequestException('Amount is too large');
    }

    return value;
  }
}

@Injectable()
export class ChainIdValidationPipe implements PipeTransform {
  private readonly supportedChains = [1, 10, 56, 137, 42161, 43114, 8453];

  transform(value: number) {
    if (!this.supportedChains.includes(value)) {
      throw new BadRequestException(
        `Unsupported chain ID: ${value}. Supported chains: ${this.supportedChains.join(', ')}`,
      );
    }

    return value;
  }
}
