'use client';

import { Card, CardContent, CardHeader, CardTitle } from '@/shared/ui/card';
import { useQuery } from '@tanstack/react-query';

interface PortfolioStatsProps {
  address: string;
}

export function PortfolioStats({ address }: PortfolioStatsProps) {
  const { data, isLoading } = useQuery({
    queryKey: ['portfolio-stats', address],
    queryFn: async () => {
      const response = await fetch(
        `${process.env.NEXT_PUBLIC_API_URL}/swap/history/${address}/stats`
      );
      return response.json();
    },
    enabled: !!address,
  });

  if (isLoading) {
    return <div>Loading portfolio...</div>;
  }

  if (!data) {
    return null;
  }

  return (
    <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
      <Card>
        <CardHeader>
          <CardTitle className="text-sm">Total Swaps</CardTitle>
        </CardHeader>
        <CardContent>
          <p className="text-2xl font-bold">{data.totalSwaps}</p>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="text-sm">Success Rate</CardTitle>
        </CardHeader>
        <CardContent>
          <p className="text-2xl font-bold">
            {data.totalSwaps > 0
              ? ((data.successfulSwaps / data.totalSwaps) * 100).toFixed(1)
              : 0}
            %
          </p>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="text-sm">Total Volume</CardTitle>
        </CardHeader>
        <CardContent>
          <p className="text-2xl font-bold">{data.totalVolume?.toFixed(2) || 0}</p>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="text-sm">Favorite DEX</CardTitle>
        </CardHeader>
        <CardContent>
          <p className="text-lg font-bold">{data.favoriteDexes?.[0] || 'N/A'}</p>
        </CardContent>
      </Card>
    </div>
  );
}
