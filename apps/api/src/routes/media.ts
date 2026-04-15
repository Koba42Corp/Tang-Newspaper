import { Hono } from 'hono';
import type { Env } from '../types/env';
import { requireAuth } from '../middleware/auth';
import type { JWTPayload } from '@tang/shared';

const media = new Hono<{ Bindings: Env; Variables: { user: JWTPayload } }>();

media.post('/upload', requireAuth, async (c) => {
  const formData = await c.req.formData();
  const file = formData.get('file') as File | null;

  if (!file) {
    return c.json({ error: 'No file provided' }, 400);
  }

  // Validate file type
  const allowedTypes = ['image/jpeg', 'image/png', 'image/webp', 'image/gif'];
  if (!allowedTypes.includes(file.type)) {
    return c.json({ error: 'Invalid file type. Allowed: JPEG, PNG, WebP, GIF' }, 400);
  }

  // Max 5MB
  if (file.size > 5 * 1024 * 1024) {
    return c.json({ error: 'File too large. Maximum 5MB' }, 400);
  }

  const user = c.get('user');
  const ext = file.name.split('.').pop() || 'jpg';
  const key = `uploads/${user.sub}/${Date.now()}.${ext}`;

  await c.env.MEDIA.put(key, file.stream(), {
    httpMetadata: {
      contentType: file.type,
    },
  });

  // Return the R2 public URL (assumes public bucket or custom domain)
  const url = `https://media.tangnewspaper.com/${key}`;

  return c.json({ url, key });
});

export default media;
