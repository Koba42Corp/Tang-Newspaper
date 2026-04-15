import { createMiddleware } from 'hono/factory';
import * as jose from 'jose';
import type { Env } from '../types/env';
import type { JWTPayload, AdminRole } from '@tang/shared';

type AuthVariables = {
  user: JWTPayload;
};

export const requireAuth = createMiddleware<{
  Bindings: Env;
  Variables: AuthVariables;
}>(async (c, next) => {
  const cookie = c.req.header('Cookie');
  const token =
    cookie
      ?.split(';')
      .find((c) => c.trim().startsWith('tang_token='))
      ?.split('=')[1]
      ?.trim() ?? c.req.header('Authorization')?.replace('Bearer ', '');

  if (!token) {
    return c.json({ error: 'Authentication required' }, 401);
  }

  try {
    const secret = new TextEncoder().encode(c.env.JWT_SECRET);
    const { payload } = await jose.jwtVerify(token, secret);
    c.set('user', payload as unknown as JWTPayload);
    await next();
  } catch {
    return c.json({ error: 'Invalid or expired token' }, 401);
  }
});

export const requireRole = (...roles: AdminRole[]) =>
  createMiddleware<{
    Bindings: Env;
    Variables: AuthVariables;
  }>(async (c, next) => {
    const user = c.get('user');
    if (!user || !roles.includes(user.role as AdminRole)) {
      return c.json({ error: 'Insufficient permissions' }, 403);
    }
    await next();
  });
