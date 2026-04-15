import { Hono } from 'hono';
import type { Env } from '../types/env';
import { requireAuth, requireRole } from '../middleware/auth';
import { createArticleSchema, updateArticleSchema } from '@tang/shared';
import type { JWTPayload } from '@tang/shared';

const articles = new Hono<{ Bindings: Env; Variables: { user: JWTPayload } }>();

articles.get('/latest', async (c) => {
  const limit = Math.min(parseInt(c.req.query('limit') || '20'), 50);

  const result = await c.env.DB.prepare(
    `SELECT a.*, s.name as section_name, s.slug as section_slug
     FROM articles a
     JOIN sections s ON a.section_id = s.id
     WHERE a.status = 'published'
     ORDER BY a.published_at DESC
     LIMIT ?`
  )
    .bind(limit)
    .all();

  return c.json({ data: result.results });
});

articles.get('/:id', async (c) => {
  const { id } = c.req.param();

  const article = await c.env.DB.prepare(
    `SELECT a.*, s.name as section_name, s.slug as section_slug
     FROM articles a
     JOIN sections s ON a.section_id = s.id
     WHERE a.id = ?`
  )
    .bind(id)
    .first();

  if (!article) {
    return c.json({ error: 'Article not found' }, 404);
  }

  return c.json({ data: article });
});

// Admin routes
articles.post('/', requireAuth, requireRole('editor', 'admin'), async (c) => {
  const body = await c.req.json();
  const parsed = createArticleSchema.safeParse(body);
  if (!parsed.success) {
    return c.json({ error: parsed.error.flatten() }, 400);
  }

  const data = parsed.data;
  const publishedAt = data.status === 'published' ? new Date().toISOString() : null;

  const result = await c.env.DB.prepare(
    `INSERT INTO articles (section_id, title, subtitle, byline, body, excerpt, image_url, image_caption, priority, status, published_at)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
     RETURNING *`
  )
    .bind(
      data.section_id,
      data.title,
      data.subtitle || null,
      data.byline,
      data.body,
      data.excerpt || null,
      data.image_url || null,
      data.image_caption || null,
      data.priority,
      data.status,
      publishedAt
    )
    .first();

  return c.json({ data: result }, 201);
});

articles.put('/:id', requireAuth, requireRole('editor', 'admin'), async (c) => {
  const { id } = c.req.param();
  const body = await c.req.json();
  const parsed = updateArticleSchema.safeParse(body);
  if (!parsed.success) {
    return c.json({ error: parsed.error.flatten() }, 400);
  }

  const data = parsed.data;
  const fields: string[] = [];
  const values: unknown[] = [];

  for (const [key, value] of Object.entries(data)) {
    if (value !== undefined) {
      fields.push(`${key} = ?`);
      values.push(value);
    }
  }

  if (fields.length === 0) {
    return c.json({ error: 'No fields to update' }, 400);
  }

  fields.push("updated_at = datetime('now')");

  if (data.status === 'published') {
    fields.push("published_at = COALESCE(published_at, datetime('now'))");
  }

  values.push(id);

  const result = await c.env.DB.prepare(
    `UPDATE articles SET ${fields.join(', ')} WHERE id = ? RETURNING *`
  )
    .bind(...values)
    .first();

  if (!result) {
    return c.json({ error: 'Article not found' }, 404);
  }

  return c.json({ data: result });
});

articles.delete('/:id', requireAuth, requireRole('admin'), async (c) => {
  const { id } = c.req.param();

  const result = await c.env.DB.prepare(
    `UPDATE articles SET status = 'archived', updated_at = datetime('now') WHERE id = ? RETURNING id`
  )
    .bind(id)
    .first();

  if (!result) {
    return c.json({ error: 'Article not found' }, 404);
  }

  return c.json({ success: true });
});

export default articles;
