import type { NewspaperPage, Article, Section } from '@tang/shared';

export interface LayoutBlock {
  type: 'headline' | 'body' | 'image' | 'classified' | 'section-header' | 'ornament';
  x: number;
  y: number;
  width: number;
  height: number;
  columnSpan: number;
  content: string;
  article?: Article;
  fontSize?: number;
  fontFamily?: string;
  fontWeight?: string;
  lineHeight?: number;
  imageUrl?: string;
}

export interface PageLayout {
  pageIndex: number;
  sectionSlug: string;
  sectionName: string;
  blocks: LayoutBlock[];
}
