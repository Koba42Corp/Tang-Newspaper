import { Hono } from 'hono';
import type { Env } from '../types/env';

const sections = new Hono<{ Bindings: Env }>();

sections.get('/', async (c) => {
  const result = await c.env.DB.prepare(
    'SELECT * FROM sections ORDER BY sort_order ASC'
  ).all();

  return c.json({ data: result.results });
});

sections.get('/:slug/articles', async (c) => {
  const { slug } = c.req.param();
  const page = parseInt(c.req.query('page') || '1');
  const pageSize = Math.min(parseInt(c.req.query('pageSize') || '20'), 50);
  const offset = (page - 1) * pageSize;

  const section = await c.env.DB.prepare(
    'SELECT id FROM sections WHERE slug = ?'
  )
    .bind(slug)
    .first();

  if (!section) {
    return c.json({ error: 'Section not found' }, 404);
  }

  const [articles, countResult] = await Promise.all([
    c.env.DB.prepare(
      `SELECT * FROM articles
       WHERE section_id = ? AND status = 'published'
       ORDER BY priority DESC, published_at DESC
       LIMIT ? OFFSET ?`
    )
      .bind(section.id, pageSize, offset)
      .all(),
    c.env.DB.prepare(
      `SELECT COUNT(*) as total FROM articles
       WHERE section_id = ? AND status = 'published'`
    )
      .bind(section.id)
      .first<{ total: number }>(),
  ]);

  const total = countResult?.total || 0;

  return c.json({
    data: articles.results,
    total,
    page,
    pageSize,
    hasMore: offset + pageSize < total,
  });
});

export default sections;
