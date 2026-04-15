import { create } from 'zustand';
import type { Section, Article, NewspaperPage } from '@tang/shared';
import { api } from '@/lib/api-client';

interface NewspaperState {
  sections: Section[];
  articles: Map<string, Article[]>;
  pages: NewspaperPage[];
  currentPage: number;
  currentSection: string;
  isLoading: boolean;
  totalPages: number;

  loadSections: () => Promise<void>;
  loadArticles: (sectionSlug: string) => Promise<void>;
  loadAllContent: () => Promise<void>;
  setCurrentPage: (page: number) => void;
  nextPage: () => void;
  prevPage: () => void;
  jumpToSection: (slug: string) => void;
}

export const useNewspaperStore = create<NewspaperState>((set, get) => ({
  sections: [],
  articles: new Map(),
  pages: [],
  currentPage: 0,
  currentSection: 'front-page',
  isLoading: false,
  totalPages: 0,

  loadSections: async () => {
    const { data } = await api.getSections();
    set({ sections: data });
  },

  loadArticles: async (sectionSlug) => {
    const { data } = await api.getSectionArticles(sectionSlug);
    set((state) => {
      const articles = new Map(state.articles);
      articles.set(sectionSlug, data);
      return { articles };
    });
  },

  loadAllContent: async () => {
    set({ isLoading: true });
    try {
      const { data: sections } = await api.getSections();
      set({ sections });

      // Load articles for all sections in parallel
      const articlePromises = sections.map(async (section: Section) => {
        const { data } = await api.getSectionArticles(section.slug);
        return { slug: section.slug, articles: data };
      });

      const results = await Promise.all(articlePromises);
      const articlesMap = new Map<string, Article[]>();
      for (const { slug, articles } of results) {
        articlesMap.set(slug, articles);
      }

      // Build pages from content (simplified - real paginator will use pretext)
      const pages: NewspaperPage[] = [];
      let pageNum = 0;

      for (const section of sections) {
        const sectionArticles = articlesMap.get(section.slug) || [];
        if (sectionArticles.length === 0) continue;

        // Each section starts on a new page
        pages.push({
          pageNumber: pageNum++,
          sectionSlug: section.slug,
          blocks: [
            { type: 'section-header', name: section.name, icon: section.icon },
            ...sectionArticles.map((article: Article) => ({
              type: 'headline' as const,
              article,
              columns: section.slug === 'front-page' ? 4 : 2,
            })),
          ],
        });
      }

      set({
        articles: articlesMap,
        pages,
        totalPages: pages.length,
        isLoading: false,
      });
    } catch (err) {
      console.error('Failed to load newspaper content:', err);
      set({ isLoading: false });
    }
  },

  setCurrentPage: (page) => {
    const { totalPages } = get();
    set({ currentPage: Math.max(0, Math.min(page, totalPages - 1)) });
  },

  nextPage: () => {
    const { currentPage, totalPages } = get();
    if (currentPage < totalPages - 1) {
      set({ currentPage: currentPage + 1 });
    }
  },

  prevPage: () => {
    const { currentPage } = get();
    if (currentPage > 0) {
      set({ currentPage: currentPage - 1 });
    }
  },

  jumpToSection: (slug) => {
    const { pages } = get();
    const pageIndex = pages.findIndex((p) => p.sectionSlug === slug);
    if (pageIndex >= 0) {
      set({ currentPage: pageIndex, currentSection: slug });
    }
  },
}));
