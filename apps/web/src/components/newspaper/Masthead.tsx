'use client';

import { useAuthStore } from '@/store/auth-store';
import { useNewspaperStore } from '@/store/newspaper-store';

export function Masthead() {
  const { wallet, logout } = useAuthStore();
  const { currentPage, pages } = useNewspaperStore();

  const currentSection = pages[currentPage]?.sectionSlug || 'front-page';
  const today = new Date().toLocaleDateString('en-US', {
    weekday: 'long',
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  });

  return (
    <div className="absolute left-0 right-0 top-0 bg-gradient-to-b from-ink/80 to-transparent px-6 py-3 backdrop-blur-sm">
      <div className="flex items-center justify-between">
        <div className="text-xs uppercase tracking-widest text-rule-light">
          {today}
        </div>

        <div className="text-center">
          <h1 className="font-headline text-lg font-bold tracking-wide text-ivory">
            The Tang Newspaper
          </h1>
        </div>

        <div className="flex items-center gap-3">
          {wallet && (
            <span className="font-mono text-xs text-rule-light">
              {wallet.slice(0, 8)}...{wallet.slice(-4)}
            </span>
          )}
          <button
            onClick={() => logout()}
            className="text-xs text-rule-light hover:text-ivory transition"
          >
            Disconnect
          </button>
        </div>
      </div>
    </div>
  );
}
