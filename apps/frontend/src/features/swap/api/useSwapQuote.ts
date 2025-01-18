'use client';

import { useQuery } from '@tanstack/react-query';
import type { SwapQuote } from '@/entities/quote/model/types';

interface UseSwapQuoteParams {
  fromToken: string;
  toToken: string;
  fromAmount: string;
  chainId?: number;
  enabled?: boolean;
}

export function useSwapQuote(params: UseSwapQuoteParams) {
  return useQuery({
    queryKey: ['swap-quote', params],
    queryFn: async (): Promise<SwapQuote> => {
      const response = await fetch(
        `${process.env.NEXT_PUBLIC_API_URL}/swap/quote`,
        {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            fromToken: params.fromToken,
            toToken: params.toToken,
            fromAmount: params.fromAmount,
            chainId: params.chainId || 1,
          }),
        },
      );

      if (!response.ok) {
        throw new Error('Failed to fetch quote');
      }

      return response.json();
    },
    enabled: params.enabled !== false && !!params.fromAmount && params.fromAmount !== '0',
    refetchInterval: 10000, // Refetch every 10 seconds
  });
}

export function useAllSwapQuotes(params: UseSwapQuoteParams) {
  return useQuery({
    queryKey: ['swap-quotes-all', params],
    queryFn: async (): Promise<SwapQuote[]> => {
      const response = await fetch(
        `${process.env.NEXT_PUBLIC_API_URL}/swap/quotes/all`,
        {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            fromToken: params.fromToken,
            toToken: params.toToken,
            fromAmount: params.fromAmount,
            chainId: params.chainId || 1,
          }),
        },
      );

      if (!response.ok) {
        throw new Error('Failed to fetch quotes');
      }

      return response.json();
    },
    enabled: params.enabled !== false && !!params.fromAmount && params.fromAmount !== '0',
  });
}
