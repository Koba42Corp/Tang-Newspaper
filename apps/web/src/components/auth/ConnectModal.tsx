'use client';

import { useState } from 'react';
import { useChiaWallet } from '@/hooks/useChiaWallet';
import { useAuthStore } from '@/store/auth-store';
import type { WalletType } from '@/lib/chia/types';

const isDev = process.env.NODE_ENV === 'development';

export function ConnectModal() {
  const { hasGoby, isConnecting, error, connect, manualVerify } =
    useChiaWallet();
  const { devBypass } = useAuthStore();
  const [mode, setMode] = useState<WalletType | null>(null);
  const [manualAddress, setManualAddress] = useState('');
  const [manualSignature, setManualSignature] = useState('');

  return (
    <div className="rounded-lg border border-rule-light bg-ivory p-8 shadow-lg">
      <h3 className="mb-6 text-center font-headline text-2xl font-bold">
        Connect Your Wallet
      </h3>

      {error && (
        <div className="mb-4 rounded border border-red-300 bg-red-50 p-3 text-sm text-red-800">
          {error}
        </div>
      )}

      {!mode && (
        <div className="space-y-3">
          {/* Goby */}
          <button
            onClick={() => connect('goby')}
            disabled={!hasGoby || isConnecting}
            className="flex w-full items-center gap-3 rounded-lg border border-rule-light px-4 py-3 text-left transition hover:bg-cream disabled:cursor-not-allowed disabled:opacity-50"
          >
            <div className="flex h-10 w-10 items-center justify-center rounded-full bg-sepia/10 text-xl">
              🦊
            </div>
            <div>
              <div className="font-semibold">Goby Wallet</div>
              <div className="text-sm text-ink-light">
                {hasGoby
                  ? 'Browser extension detected'
                  : 'Not installed'}
              </div>
            </div>
          </button>

          {/* WalletConnect */}
          <button
            disabled
            className="flex w-full items-center gap-3 rounded-lg border border-rule-light px-4 py-3 text-left opacity-50"
          >
            <div className="flex h-10 w-10 items-center justify-center rounded-full bg-sepia/10 text-xl">
              🔗
            </div>
            <div>
              <div className="font-semibold">WalletConnect</div>
              <div className="text-sm text-ink-light">Coming soon</div>
            </div>
          </button>

          {/* Manual */}
          <button
            onClick={() => setMode('manual')}
            className="flex w-full items-center gap-3 rounded-lg border border-rule-light px-4 py-3 text-left transition hover:bg-cream"
          >
            <div className="flex h-10 w-10 items-center justify-center rounded-full bg-sepia/10 text-xl">
              ✏️
            </div>
            <div>
              <div className="font-semibold">Manual Verification</div>
              <div className="text-sm text-ink-light">
                Sign with Chia CLI wallet
              </div>
            </div>
          </button>
        </div>
      )}

      {mode === 'manual' && (
        <div className="space-y-4">
          <button
            onClick={() => setMode(null)}
            className="mb-2 text-sm text-sepia hover:underline"
          >
            &larr; Back
          </button>

          <div>
            <label className="mb-1 block text-sm font-semibold">
              Wallet Address
            </label>
            <input
              type="text"
              value={manualAddress}
              onChange={(e) => setManualAddress(e.target.value)}
              placeholder="xch1..."
              className="w-full rounded border border-rule-light bg-white px-3 py-2 font-mono text-sm focus:border-sepia focus:outline-none"
            />
          </div>

          <div>
            <label className="mb-1 block text-sm font-semibold">
              Signature
            </label>
            <textarea
              value={manualSignature}
              onChange={(e) => setManualSignature(e.target.value)}
              placeholder="Paste your BLS signature here..."
              rows={3}
              className="w-full rounded border border-rule-light bg-white px-3 py-2 font-mono text-sm focus:border-sepia focus:outline-none"
            />
            <p className="mt-1 text-xs text-ink-light">
              Sign the challenge message with:{' '}
              <code className="rounded bg-cream px-1">
                chia keys sign --message &quot;...&quot;
              </code>
            </p>
          </div>

          <button
            onClick={() => manualVerify(manualAddress, manualSignature)}
            disabled={
              isConnecting || !manualAddress || !manualSignature
            }
            className="w-full rounded-lg bg-ink py-3 font-semibold text-ivory transition hover:bg-ink-light disabled:opacity-50"
          >
            {isConnecting ? 'Verifying...' : 'Verify & Connect'}
          </button>
        </div>
      )}

      {isConnecting && mode !== 'manual' && (
        <div className="mt-4 text-center text-sm text-ink-light">
          <div className="mb-2 animate-pulse text-2xl">&#9676;</div>
          Connecting to wallet...
        </div>
      )}

      {isDev && (
        <div className="mt-6 border-t border-rule-light pt-4">
          <button
            onClick={devBypass}
            className="w-full rounded-lg border-2 border-dashed border-sepia/40 py-3 text-sm font-semibold text-sepia transition hover:bg-cream"
          >
            Dev Mode: Skip Wallet Auth
          </button>
        </div>
      )}
    </div>
  );
}
