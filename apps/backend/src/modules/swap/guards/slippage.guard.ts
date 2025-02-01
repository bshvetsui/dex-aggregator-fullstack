import { Injectable, Logger, BadRequestException } from '@nestjs/common';

@Injectable()
export class SlippageGuard {
  private readonly logger = new Logger(SlippageGuard.name);
  private readonly MAX_SLIPPAGE = 5; // 5%

  /**
   * Validates that slippage is within acceptable limits
   */
  validateSlippage(
    expectedOutput: string,
    actualOutput: string,
    userSlippage?: number,
  ): void {
    const expected = BigInt(expectedOutput);
    const actual = BigInt(actualOutput);
    const maxSlippage = userSlippage || this.MAX_SLIPPAGE;

    // Calculate actual slippage percentage
    const difference = expected - actual;
    const slippagePercentage = Number((difference * BigInt(10000)) / expected) / 100;

    this.logger.debug(
      `Slippage check: expected=${expectedOutput}, actual=${actualOutput}, slippage=${slippagePercentage}%`,
    );

    if (slippagePercentage > maxSlippage) {
      throw new BadRequestException(
        `Slippage too high: ${slippagePercentage.toFixed(2)}% exceeds maximum ${maxSlippage}%`,
      );
    }

    if (slippagePercentage < 0) {
      this.logger.warn('Negative slippage detected - better than expected output');
    }
  }

  /**
   * Calculates minimum output amount based on slippage tolerance
   */
  calculateMinOutput(expectedOutput: string, slippage: number): string {
    const expected = BigInt(expectedOutput);
    const slippageBps = BigInt(Math.floor(slippage * 100));
    const minOutput = (expected * (BigInt(10000) - slippageBps)) / BigInt(10000);

    return minOutput.toString();
  }

  /**
   * Validates price impact is not too high
   */
  validatePriceImpact(priceImpact: number): void {
    const MAX_PRICE_IMPACT = 10; // 10%

    if (priceImpact > MAX_PRICE_IMPACT) {
      throw new BadRequestException(
        `Price impact too high: ${priceImpact.toFixed(2)}% exceeds maximum ${MAX_PRICE_IMPACT}%`,
      );
    }
  }
}
