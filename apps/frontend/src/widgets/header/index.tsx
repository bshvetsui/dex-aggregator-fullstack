'use client';

import { Button } from '@/shared/ui/button';
import { useAccount, useConnect, useDisconnect } from 'wagmi';
import Link from 'next/link';

export function Header() {
  const { address, isConnected } = useAccount();
  const { connect, connectors } = useConnect();
  const { disconnect } = useDisconnect();

  return (
    <header className="border-b bg-white/50 dark:bg-slate-900/50 backdrop-blur-sm">
      <div className="container mx-auto px-4 py-4 flex items-center justify-between">
        <div className="flex items-center gap-8">
          <Link href="/" className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-full bg-primary" />
            <h1 className="text-xl font-bold">DEX Aggregator</h1>
          </Link>

          <nav className="hidden md:flex items-center gap-6">
            <Link href="/" className="text-sm hover:text-primary transition-colors">
              Swap
            </Link>
            <Link href="/analytics" className="text-sm hover:text-primary transition-colors">
              Analytics
            </Link>
            <Link href="/limit-orders" className="text-sm hover:text-primary transition-colors">
              Limit Orders
            </Link>
            <Link href="/bridge" className="text-sm hover:text-primary transition-colors">
              Bridge
            </Link>
          </nav>
        </div>

        <nav className="flex items-center gap-4">
          {isConnected ? (
            <div className="flex items-center gap-2">
              <span className="text-sm text-muted-foreground">
                {address?.slice(0, 6)}...{address?.slice(-4)}
              </span>
              <Button onClick={() => disconnect()} variant="outline" size="sm">
                Disconnect
              </Button>
            </div>
          ) : (
            <Button
              onClick={() => connect({ connector: connectors[0] })}
              size="sm"
            >
              Connect Wallet
            </Button>
          )}
        </nav>
      </div>
    </header>
  );
}
