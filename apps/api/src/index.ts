import { Hono } from 'hono';
import { corsMiddleware } from './middleware/cors';
import type { Env } from './types/env';
import sections from './routes/sections';
import articles from './routes/articles';
import auth from './routes/auth';
import submissions from './routes/submissions';
import media from './routes/media';

const app = new Hono<{ Bindings: Env }>();

// CORS middleware
app.use('*', corsMiddleware);

// Health check
app.get('/', (c) => c.json({ name: 'Tang Newspaper API', version: '0.1.0' }));

// Routes
app.route('/sections', sections);
app.route('/articles', articles);
app.route('/auth', auth);
app.route('/submissions', submissions);
app.route('/media', media);

// 404 handler
app.notFound((c) => c.json({ error: 'Not found' }, 404));

// Error handler
app.onError((err, c) => {
  console.error('Unhandled error:', err);
  return c.json({ error: 'Internal server error' }, 500);
});

export default app;
