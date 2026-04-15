'use client';

import { useAuthStore } from '@/store/auth-store';
import { ConnectModal } from '@/components/auth/ConnectModal';
import { useRouter } from 'next/navigation';
import { useEffect } from 'react';

export default function LandingPage() {
  const { isAuthenticated, checkAuth } = useAuthStore();
  const router = useRouter();

  useEffect(() => {
    checkAuth();
  }, [checkAuth]);

  useEffect(() => {
    if (isAuthenticated) {
      router.push('/paper');
    }
  }, [isAuthenticated, router]);

  return (
    <main className="flex min-h-screen flex-col items-center justify-center px-4">
      {/* Masthead */}
      <div className="mb-12 text-center">
        <div className="mb-2 text-sm uppercase tracking-[0.5em] text-sepia">
          Est. 2026
        </div>
        <h1 className="font-headline text-7xl font-black tracking-tight text-ink md:text-8xl">
          The Tang
        </h1>
        <h2 className="font-headline text-5xl font-black tracking-tight text-ink md:text-6xl">
          Newspaper
        </h2>
        <div className="ornament mt-4">&#10022;</div>
        <p className="mt-4 max-w-md font-caption text-lg text-ink-light">
          A decentralized community newspaper powered by Chia blockchain.
          Connect your wallet to read today&apos;s edition.
        </p>
      </div>

      {/* NFT Gate */}
      <div className="w-full max-w-md">
        <ConnectModal />
      </div>

      {/* Footer info */}
      <div className="mt-16 text-center text-sm text-sepia">
        <p>
          Access requires ownership of a Tang Newspaper NFT on the Chia
          blockchain.
        </p>
      </div>
    </main>
  );
}
