'use client';

import { Card, CardContent, CardHeader, CardTitle } from '@/shared/ui/card';
import type { SwapQuote } from '@/entities/quote/model/types';

interface QuoteComparisonProps {
  quotes: SwapQuote[];
}

export function QuoteComparison({ quotes }: QuoteComparisonProps) {
  if (quotes.length === 0) {
    return null;
  }

  const bestQuote = quotes[0]; // Assuming sorted

  return (
    <div className="space-y-2">
      <h3 className="text-sm font-medium text-muted-foreground">
        Compare Quotes ({quotes.length} DEXes)
      </h3>

      <div className="space-y-2">
        {quotes.map((quote, index) => (
          <Card
            key={`${quote.dexName}-${index}`}
            className={index === 0 ? 'border-primary' : ''}
          >
            <CardContent className="p-4">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <span className="font-medium">{quote.dexName}</span>
                  {index === 0 && (
                    <span className="text-xs bg-primary text-primary-foreground px-2 py-1 rounded">
                      Best
                    </span>
                  )}
                  {quote.mevProtection && (
                    <span className="text-xs bg-green-100 text-green-700 px-2 py-1 rounded">
                      MEV Protected
                    </span>
                  )}
                </div>

                <div className="text-right">
                  <div className="font-semibold">
                    {formatAmount(quote.toAmount)} {quote.toToken}
                  </div>
                  <div className="text-xs text-muted-foreground">
                    Gas: ~{formatGas(quote.estimatedGas)}
                  </div>
                </div>
              </div>

              {quote.priceImpact > 1 && (
                <div className="mt-2 text-xs text-orange-600">
                  Price impact: {quote.priceImpact.toFixed(2)}%
                </div>
              )}
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
}

function formatAmount(amount: string): string {
  const num = Number(amount);
  if (num === 0) return '0';
  if (num < 0.01) return num.toExponential(2);
  return num.toFixed(6);
}

function formatGas(gas: string): string {
  const num = Number(gas);
  if (num < 1000) return `${num}`;
  if (num < 1000000) return `${(num / 1000).toFixed(1)}K`;
  return `${(num / 1000000).toFixed(2)}M`;
}
