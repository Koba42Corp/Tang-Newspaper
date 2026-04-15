import { cors } from 'hono/cors';
import type { Env } from '../types/env';

export const corsMiddleware = cors({
  origin: (origin) => origin || 'http://localhost:3000',
  allowHeaders: ['Content-Type', 'Authorization'],
  allowMethods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
  credentials: true,
  maxAge: 86400,
});
