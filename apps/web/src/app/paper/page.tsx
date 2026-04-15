'use client';

import dynamic from 'next/dynamic';

// Dynamic import to avoid SSR issues with Three.js
const NewspaperViewer = dynamic(
  () =>
    import('@/components/newspaper/NewspaperViewer').then(
      (mod) => mod.NewspaperViewer
    ),
  {
    ssr: false,
    loading: () => (
      <div className="flex min-h-screen items-center justify-center bg-[#2a1f14]">
        <div className="text-center">
          <div className="mb-4 animate-pulse font-headline text-4xl text-ivory">
            The Tang Newspaper
          </div>
          <div className="text-sm text-rule-light">
            Preparing today&apos;s edition...
          </div>
        </div>
      </div>
    ),
  }
);

export default function PaperPage() {
  return <NewspaperViewer />;
}
