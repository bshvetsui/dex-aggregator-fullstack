'use client';

import { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/shared/ui/card';
import { Input } from '@/shared/ui/input';
import { Button } from '@/shared/ui/button';

export function SwapSettings() {
  const [slippage, setSlippage] = useState('0.5');
  const [deadline, setDeadline] = useState('20');
  const [mevProtection, setMevProtection] = useState(true);

  const presetSlippages = ['0.1', '0.5', '1.0', '3.0'];

  return (
    <Card>
      <CardHeader>
        <CardTitle>Swap Settings</CardTitle>
      </CardHeader>
      <CardContent className="space-y-6">
        {/* Slippage Tolerance */}
        <div className="space-y-2">
          <label className="text-sm font-medium">Slippage Tolerance</label>
          <div className="flex gap-2">
            {presetSlippages.map((preset) => (
              <Button
                key={preset}
                variant={slippage === preset ? 'default' : 'outline'}
                size="sm"
                onClick={() => setSlippage(preset)}
              >
                {preset}%
              </Button>
            ))}
          </div>
          <div className="flex items-center gap-2">
            <Input
              type="number"
              value={slippage}
              onChange={(e) => setSlippage(e.target.value)}
              className="w-24"
              step="0.1"
            />
            <span className="text-sm text-muted-foreground">%</span>
          </div>
        </div>

        {/* Transaction Deadline */}
        <div className="space-y-2">
          <label className="text-sm font-medium">Transaction Deadline</label>
          <div className="flex items-center gap-2">
            <Input
              type="number"
              value={deadline}
              onChange={(e) => setDeadline(e.target.value)}
              className="w-24"
            />
            <span className="text-sm text-muted-foreground">minutes</span>
          </div>
        </div>

        {/* MEV Protection */}
        <div className="flex items-center justify-between">
          <div>
            <p className="text-sm font-medium">MEV Protection</p>
            <p className="text-xs text-muted-foreground">
              Protect against front-running via Flashbots
            </p>
          </div>
          <Button
            variant={mevProtection ? 'default' : 'outline'}
            size="sm"
            onClick={() => setMevProtection(!mevProtection)}
          >
            {mevProtection ? 'Enabled' : 'Disabled'}
          </Button>
        </div>

        {/* Save Button */}
        <Button className="w-full">Save Settings</Button>
      </CardContent>
    </Card>
  );
}
