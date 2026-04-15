'use client';

import { useEffect } from 'react';
import { PageBook } from './PageBook';
import { PageTurnControls } from './PageTurnControls';
import { Masthead } from './Masthead';
import { useNewspaperStore } from '@/store/newspaper-store';

export function NewspaperViewer() {
  const { loadAllContent, isLoading, sections, currentPage, totalPages } =
    useNewspaperStore();

  useEffect(() => {
    loadAllContent();
  }, [loadAllContent]);

  if (isLoading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#2a1f14]">
        <div className="text-center">
          <div className="mb-4 animate-pulse font-headline text-4xl text-ivory">
            The Tang Newspaper
          </div>
          <div className="text-sm text-rule-light">
            Loading today&apos;s edition...
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="relative h-screen w-screen overflow-hidden bg-[#2a1f14]">
      {/* 3D Newspaper Canvas */}
      <PageBook />

      {/* Overlay UI */}
      <Masthead />
      <PageTurnControls />

      {/* Page number indicator */}
      <div className="absolute bottom-4 left-1/2 -translate-x-1/2 rounded-full bg-ink/60 px-4 py-1 text-sm text-ivory backdrop-blur-sm">
        Page {currentPage + 1} of {totalPages}
      </div>

      {/* Section navigation */}
      <div className="absolute left-4 top-1/2 -translate-y-1/2 space-y-2">
        {sections.map((section) => (
          <button
            key={section.slug}
            onClick={() => useNewspaperStore.getState().jumpToSection(section.slug)}
            className="block w-8 h-8 rounded-full bg-ink/40 text-xs text-ivory backdrop-blur-sm hover:bg-ink/70 transition flex items-center justify-center"
            title={section.name}
          >
            {section.icon}
          </button>
        ))}
      </div>
    </div>
  );
}
