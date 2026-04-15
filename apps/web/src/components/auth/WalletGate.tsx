'use client';

import { useEffect, useRef } from 'react';
import { useAuthStore } from '@/store/auth-store';
import { useRouter } from 'next/navigation';

export function WalletGate({ children }: { children: React.ReactNode }) {
  const { isAuthenticated, isLoading, checkAuth } = useAuthStore();
  const router = useRouter();
  const checkedRef = useRef(false);

  useEffect(() => {
    // Skip API check if already authenticated (e.g. dev bypass)
    if (!isAuthenticated && !checkedRef.current) {
      checkedRef.current = true;
      checkAuth();
    }
  }, [isAuthenticated, checkAuth]);

  useEffect(() => {
    // Only redirect after loading is done and we know auth failed
    if (!isLoading && !isAuthenticated && checkedRef.current) {
      router.push('/');
    }
  }, [isAuthenticated, isLoading, router]);

  if (isLoading || (!isAuthenticated && !checkedRef.current)) {
    return (
      <div className="flex min-h-screen items-center justify-center">
        <div className="animate-pulse text-center">
          <div className="font-headline text-2xl text-sepia">
            Checking access...
          </div>
        </div>
      </div>
    );
  }

  if (!isAuthenticated) {
    return null;
  }

  return <>{children}</>;
}
