import { Hono } from 'hono';
import type { Env } from '../types/env';
import { requireAuth, requireRole } from '../middleware/auth';
import { submitArticleSchema, moderateSubmissionSchema } from '@tang/shared';
import type { JWTPayload } from '@tang/shared';

const submissions = new Hono<{
  Bindings: Env;
  Variables: { user: JWTPayload };
}>();

// Submit content (authenticated users)
submissions.post('/', requireAuth, async (c) => {
  const user = c.get('user');
  const body = await c.req.json();
  const parsed = submitArticleSchema.safeParse(body);
  if (!parsed.success) {
    return c.json({ error: parsed.error.flatten() }, 400);
  }

  const data = parsed.data;

  const result = await c.env.DB.prepare(
    `INSERT INTO submissions (section_id, title, body, byline, submitter_address, image_url)
     VALUES (?, ?, ?, ?, ?, ?)
     RETURNING *`
  )
    .bind(
      data.section_id,
      data.title,
      data.body,
      data.byline,
      user.sub,
      data.image_url || null
    )
    .first();

  return c.json({ data: result }, 201);
});

// Get own submissions
submissions.get('/mine', requireAuth, async (c) => {
  const user = c.get('user');

  const result = await c.env.DB.prepare(
    `SELECT s.*, sec.name as section_name
     FROM submissions s
     JOIN sections sec ON s.section_id = sec.id
     WHERE s.submitter_address = ?
     ORDER BY s.created_at DESC`
  )
    .bind(user.sub)
    .all();

  return c.json({ data: result.results });
});

// Admin: list pending submissions
submissions.get(
  '/pending',
  requireAuth,
  requireRole('moderator', 'editor', 'admin'),
  async (c) => {
    const result = await c.env.DB.prepare(
      `SELECT s.*, sec.name as section_name
       FROM submissions s
       JOIN sections sec ON s.section_id = sec.id
       WHERE s.status = 'pending'
       ORDER BY s.created_at ASC`
    ).all();

    return c.json({ data: result.results });
  }
);

// Admin: moderate a submission
submissions.put(
  '/:id/moderate',
  requireAuth,
  requireRole('moderator', 'editor', 'admin'),
  async (c) => {
    const { id } = c.req.param();
    const body = await c.req.json();
    const parsed = moderateSubmissionSchema.safeParse(body);
    if (!parsed.success) {
      return c.json({ error: parsed.error.flatten() }, 400);
    }

    const { status, reviewer_note } = parsed.data;

    const submission = await c.env.DB.prepare(
      `UPDATE submissions
       SET status = ?, reviewer_note = ?, reviewed_at = datetime('now')
       WHERE id = ? AND status = 'pending'
       RETURNING *`
    )
      .bind(status, reviewer_note || null, id)
      .first();

    if (!submission) {
      return c.json({ error: 'Submission not found or already moderated' }, 404);
    }

    // If approved, create an article from the submission
    if (status === 'approved') {
      await c.env.DB.prepare(
        `INSERT INTO articles (section_id, title, byline, body, image_url, status, published_at)
         VALUES (?, ?, ?, ?, ?, 'published', datetime('now'))`
      )
        .bind(
          submission.section_id,
          submission.title,
          submission.byline,
          submission.body,
          submission.image_url
        )
        .run();
    }

    return c.json({ data: submission });
  }
);

export default submissions;
