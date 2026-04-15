const API_BASE = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8787';

class ApiError extends Error {
  constructor(
    public status: number,
    message: string
  ) {
    super(message);
    this.name = 'ApiError';
  }
}

async function request<T>(
  path: string,
  options?: RequestInit
): Promise<T> {
  const res = await fetch(`${API_BASE}${path}`, {
    ...options,
    credentials: 'include',
    headers: {
      'Content-Type': 'application/json',
      ...options?.headers,
    },
  });

  if (!res.ok) {
    const body = await res.json().catch(() => ({ error: res.statusText }));
    throw new ApiError(res.status, body.error || res.statusText);
  }

  return res.json();
}

export const api = {
  // Sections
  getSections: () => request<{ data: any[] }>('/sections'),
  getSectionArticles: (slug: string, page = 1) =>
    request<{ data: any[]; total: number; hasMore: boolean }>(
      `/sections/${slug}/articles?page=${page}`
    ),

  // Articles
  getLatestArticles: (limit = 20) =>
    request<{ data: any[] }>(`/articles/latest?limit=${limit}`),
  getArticle: (id: string) => request<{ data: any }>(`/articles/${id}`),

  // Auth
  challenge: (publicKey: string) =>
    request<{ nonce: string; message: string }>('/auth/challenge', {
      method: 'POST',
      body: JSON.stringify({ publicKey }),
    }),
  verify: (publicKey: string, signature: string, nonce: string) =>
    request<{ jwt: string; expiresAt: number }>('/auth/verify', {
      method: 'POST',
      body: JSON.stringify({ publicKey, signature, nonce }),
    }),
  authStatus: () =>
    request<{ authenticated: boolean; wallet?: string; role?: string }>(
      '/auth/status'
    ),
  logout: () => request<{ success: boolean }>('/auth/logout', { method: 'POST' }),

  // Submissions
  submit: (data: {
    section_id: string;
    title: string;
    body: string;
    byline: string;
    image_url?: string;
  }) =>
    request<{ data: any }>('/submissions', {
      method: 'POST',
      body: JSON.stringify(data),
    }),
  getMySubmissions: () => request<{ data: any[] }>('/submissions/mine'),

  // Media
  uploadImage: async (file: File) => {
    const formData = new FormData();
    formData.append('file', file);
    const res = await fetch(`${API_BASE}/media/upload`, {
      method: 'POST',
      credentials: 'include',
      body: formData,
    });
    if (!res.ok) {
      const body = await res.json().catch(() => ({ error: res.statusText }));
      throw new ApiError(res.status, body.error || res.statusText);
    }
    return res.json() as Promise<{ url: string; key: string }>;
  },
};
