'use client';

import { usePageTurn } from '@/hooks/usePageTurn';
import { useNewspaperStore } from '@/store/newspaper-store';

export function PageTurnControls() {
  const { turnForward, turnBackward } = usePageTurn();
  const { currentPage, totalPages } = useNewspaperStore();

  return (
    <>
      {/* Left arrow */}
      {currentPage > 0 && (
        <button
          onClick={turnBackward}
          className="absolute left-6 top-1/2 -translate-y-1/2 rounded-full bg-ink/30 p-3 text-2xl text-ivory backdrop-blur-sm transition hover:bg-ink/60"
          aria-label="Previous page"
        >
          &#8249;
        </button>
      )}

      {/* Right arrow */}
      {currentPage < totalPages - 1 && (
        <button
          onClick={turnForward}
          className="absolute right-6 top-1/2 -translate-y-1/2 rounded-full bg-ink/30 p-3 text-2xl text-ivory backdrop-blur-sm transition hover:bg-ink/60"
          aria-label="Next page"
        >
          &#8250;
        </button>
      )}
    </>
  );
}
