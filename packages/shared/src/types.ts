export interface Section {
  id: string;
  name: string;
  slug: string;
  sort_order: number;
  icon: string | null;
  created_at: string;
  updated_at: string;
}

export type ArticleStatus = 'draft' | 'pending' | 'published' | 'archived';

export interface Article {
  id: string;
  section_id: string;
  title: string;
  subtitle: string | null;
  byline: string;
  body: string;
  excerpt: string | null;
  image_url: string | null;
  image_caption: string | null;
  priority: number;
  status: ArticleStatus;
  published_at: string | null;
  created_at: string;
  updated_at: string;
}

export type SubmissionStatus = 'pending' | 'approved' | 'rejected';

export interface Submission {
  id: string;
  section_id: string;
  title: string;
  body: string;
  byline: string;
  submitter_address: string;
  image_url: string | null;
  status: SubmissionStatus;
  reviewer_note: string | null;
  created_at: string;
  reviewed_at: string | null;
}

export type AdminRole = 'moderator' | 'editor' | 'admin';

export interface Admin {
  wallet_address: string;
  role: AdminRole;
  created_at: string;
}

export interface NFTAccessLog {
  id: string;
  wallet_address: string;
  nft_id: string;
  collection_id: string;
  verified_at: string;
  ip_address: string | null;
}

export interface AuthChallenge {
  nonce: string;
  message: string;
}

export interface AuthToken {
  jwt: string;
  expiresAt: number;
}

export interface JWTPayload {
  sub: string;
  pub: string;
  nft: string;
  col: string;
  role: 'reader' | AdminRole;
  iat: number;
  exp: number;
}

export interface PaginatedResponse<T> {
  data: T[];
  total: number;
  page: number;
  pageSize: number;
  hasMore: boolean;
}

export interface NewspaperPage {
  pageNumber: number;
  sectionSlug: string;
  blocks: PageBlock[];
}

export type PageBlock =
  | { type: 'headline'; article: Article; columns: number }
  | { type: 'article'; article: Article; startLine: number; endLine: number; column: number }
  | { type: 'image'; url: string; caption: string | null; column: number; height: number }
  | { type: 'classified'; text: string; contact: string }
  | { type: 'section-header'; name: string; icon: string | null }
  | { type: 'continued'; articleId: string; fromPage: number };
