import { createMiddleware } from 'hono/factory';
import type { Env } from '../types/env';

export const rateLimit = (maxRequests: number, windowSeconds: number) =>
  createMiddleware<{ Bindings: Env }>(async (c, next) => {
    const ip = c.req.header('CF-Connecting-IP') || 'unknown';
    const key = `rl:${ip}:${c.req.path}`;

    const current = await c.env.KV.get(key);
    const count = current ? parseInt(current, 10) : 0;

    if (count >= maxRequests) {
      return c.json({ error: 'Rate limit exceeded' }, 429);
    }

    await c.env.KV.put(key, String(count + 1), {
      expirationTtl: windowSeconds,
    });

    await next();
  });
