'use client';

import { useState, useCallback, useEffect } from 'react';
import type { WalletConnection, WalletType } from '@/lib/chia/types';
import { connectWallet, authenticateWithWallet } from '@/lib/chia/nft-verify';
import { detectGoby } from '@/lib/chia/goby';
import { useAuthStore } from '@/store/auth-store';
import { api } from '@/lib/api-client';

export function useChiaWallet() {
  const [connection, setConnection] = useState<WalletConnection | null>(null);
  const [isConnecting, setIsConnecting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const { login } = useAuthStore();

  const [hasGoby, setHasGoby] = useState(false);

  useEffect(() => {
    setHasGoby(detectGoby());
  }, []);

  const connect = useCallback(async (type: WalletType = 'goby') => {
    setIsConnecting(true);
    setError(null);

    try {
      if (type === 'manual') {
        // Manual mode: don't auto-connect, just set type
        return;
      }

      const conn = await connectWallet();
      setConnection(conn);

      // Automatically authenticate after connecting
      const { nonce, message } = await api.challenge(conn.publicKey);

      // Sign happens inside authenticateWithWallet
      await authenticateWithWallet(conn);

      // Auth store gets updated via the verify endpoint setting cookies
      await useAuthStore.getState().checkAuth();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Connection failed');
    } finally {
      setIsConnecting(false);
    }
  }, []);

  const manualVerify = useCallback(
    async (address: string, signature: string) => {
      setIsConnecting(true);
      setError(null);

      try {
        // For manual, the address IS the public key stand-in
        const { nonce, message } = await api.challenge(address);
        await api.verify(address, signature, nonce);
        await useAuthStore.getState().checkAuth();

        setConnection({ type: 'manual', publicKey: address, address });
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Verification failed');
      } finally {
        setIsConnecting(false);
      }
    },
    []
  );

  const disconnect = useCallback(async () => {
    setConnection(null);
    await useAuthStore.getState().logout();
  }, []);

  return {
    connection,
    isConnecting,
    error,
    hasGoby,
    connect,
    manualVerify,
    disconnect,
  };
}
