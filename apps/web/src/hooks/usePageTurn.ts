'use client';

import { useCallback, useEffect } from 'react';
import { useNewspaperStore } from '@/store/newspaper-store';

/**
 * Simplified page turn hook.
 *
 * In the Dracattus bone-curl system, page turning is driven entirely by
 * per-frame bone rotation via dampAngle. There is no GSAP timeline —
 * each leaf tracks its own opened/closed state and transition timestamp.
 *
 * This hook only manages the logical current page and provides step-based
 * navigation (forward/backward). The visual animation is handled by
 * BookLeaf components responding to state changes.
 */
export function usePageTurn() {
  const { nextPage, prevPage, currentPage, totalPages } = useNewspaperStore();

  const turnForward = useCallback(() => {
    if (currentPage < totalPages - 2) {
      nextPage();
    }
  }, [currentPage, totalPages, nextPage]);

  const turnBackward = useCallback(() => {
    if (currentPage > 0) {
      prevPage();
    }
  }, [currentPage, prevPage]);

  // Keyboard navigation
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'ArrowRight' || e.key === ' ') {
        e.preventDefault();
        turnForward();
      } else if (e.key === 'ArrowLeft') {
        e.preventDefault();
        turnBackward();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [turnForward, turnBackward]);

  return {
    turnForward,
    turnBackward,
    currentPage,
    totalPages,
  };
}
