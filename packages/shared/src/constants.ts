export const SECTIONS = [
  { name: 'Front Page', slug: 'front-page', sort_order: 0, icon: '📰' },
  { name: 'News', slug: 'news', sort_order: 1, icon: '🗞️' },
  { name: 'Editorials & Opinion', slug: 'editorials', sort_order: 2, icon: '✍️' },
  { name: 'Business & Finance', slug: 'business', sort_order: 3, icon: '📈' },
  { name: 'Sports', slug: 'sports', sort_order: 4, icon: '⚽' },
  { name: 'Entertainment & Arts', slug: 'entertainment', sort_order: 5, icon: '🎭' },
  { name: 'Classifieds', slug: 'classifieds', sort_order: 6, icon: '📋' },
  { name: 'Comics & Puzzles', slug: 'comics', sort_order: 7, icon: '🎨' },
  { name: 'Obituaries', slug: 'obituaries', sort_order: 8, icon: '🕊️' },
  { name: 'Community & Events', slug: 'community', sort_order: 9, icon: '🏘️' },
] as const;

export const PAGE_WIDTH = 2048;
export const PAGE_HEIGHT = 2560;
export const PAGE_ASPECT = PAGE_WIDTH / PAGE_HEIGHT;

export const COLUMNS = {
  'front-page': 4,
  'news': 4,
  'editorials': 2,
  'business': 3,
  'sports': 3,
  'entertainment': 3,
  'classifieds': 5,
  'comics': 2,
  'obituaries': 3,
  'community': 3,
} as const;

export const FONTS = {
  headline: '"Playfair Display", Georgia, serif',
  body: '"Source Serif Pro", "Times New Roman", serif',
  caption: '"Old Standard TT", Georgia, serif',
  mono: '"IBM Plex Mono", "Courier New", monospace',
} as const;

export const EASING = {
  pageTurn: 'power2.inOut',
  pageSettle: 'back.out(1.2)',
  pageLift: 'power2.out',
  uiEnter: 'power3.out',
  uiExit: 'power2.in',
} as const;

export const CURL_TIMELINE = {
  liftDuration: 0.15,
  turnDuration: 0.60,
  settleDuration: 0.20,
  totalDuration: 0.95,
} as const;

export const TEXT_PHYSICS = {
  springK: 0.15,
  damping: 0.85,
  influenceRadius: 60,
  maxDisplacement: 20,
} as const;
