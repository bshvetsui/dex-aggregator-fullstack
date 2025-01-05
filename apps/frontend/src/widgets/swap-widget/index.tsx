'use client';

import { Card, CardContent, CardHeader, CardTitle } from '@/shared/ui/card';
import { Input } from '@/shared/ui/input';
import { Button } from '@/shared/ui/button';
import { useState } from 'react';

export function SwapWidget() {
  const [fromAmount, setFromAmount] = useState('');
  const [toAmount, setToAmount] = useState('');

  return (
    <div className="max-w-md mx-auto mt-8">
      <Card>
        <CardHeader>
          <CardTitle>Swap Tokens</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="space-y-2">
            <label className="text-sm font-medium">From</label>
            <div className="flex gap-2">
              <Input
                type="number"
                placeholder="0.0"
                value={fromAmount}
                onChange={(e) => setFromAmount(e.target.value)}
                className="flex-1"
              />
              <Button variant="outline" className="w-24">
                ETH
              </Button>
            </div>
          </div>

          <div className="flex justify-center">
            <div className="w-10 h-10 rounded-full bg-muted flex items-center justify-center">
              ↓
            </div>
          </div>

          <div className="space-y-2">
            <label className="text-sm font-medium">To</label>
            <div className="flex gap-2">
              <Input
                type="number"
                placeholder="0.0"
                value={toAmount}
                onChange={(e) => setToAmount(e.target.value)}
                className="flex-1"
                readOnly
              />
              <Button variant="outline" className="w-24">
                USDC
              </Button>
            </div>
          </div>

          <Button className="w-full" size="lg">
            Connect Wallet to Swap
          </Button>

          <div className="text-xs text-muted-foreground space-y-1">
            <div className="flex justify-between">
              <span>Best Rate:</span>
              <span>Finding routes...</span>
            </div>
            <div className="flex justify-between">
              <span>MEV Protection:</span>
              <span className="text-green-600">Enabled</span>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
