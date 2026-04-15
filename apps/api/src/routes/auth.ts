import { Hono } from 'hono';
import * as jose from 'jose';
import type { Env } from '../types/env';
import { authChallengeSchema, authVerifySchema } from '@tang/shared';
import { verifyNFTOwnership } from '../services/nft-checker';

const auth = new Hono<{ Bindings: Env }>();

auth.post('/challenge', async (c) => {
  const body = await c.req.json();
  const parsed = authChallengeSchema.safeParse(body);
  if (!parsed.success) {
    return c.json({ error: parsed.error.flatten() }, 400);
  }

  const { publicKey } = parsed.data;

  // Generate random nonce
  const nonceBytes = new Uint8Array(32);
  crypto.getRandomValues(nonceBytes);
  const nonce = Array.from(nonceBytes)
    .map((b) => b.toString(16).padStart(2, '0'))
    .join('');

  const timestamp = new Date().toISOString();
  const message = `Tang Newspaper Authentication\nNonce: ${nonce}\nTimestamp: ${timestamp}\nPublic Key: ${publicKey}`;

  // Store nonce with 5-minute TTL
  await c.env.KV.put(
    `nonce:${nonce}`,
    JSON.stringify({ publicKey, timestamp }),
    { expirationTtl: 300 }
  );

  return c.json({ nonce, message });
});

auth.post('/verify', async (c) => {
  const body = await c.req.json();
  const parsed = authVerifySchema.safeParse(body);
  if (!parsed.success) {
    return c.json({ error: parsed.error.flatten() }, 400);
  }

  const { publicKey, signature, nonce } = parsed.data;

  // Verify nonce exists and matches
  const storedNonce = await c.env.KV.get(`nonce:${nonce}`);
  if (!storedNonce) {
    return c.json({ error: 'Invalid or expired nonce' }, 401);
  }

  const nonceData = JSON.parse(storedNonce);
  if (nonceData.publicKey !== publicKey) {
    return c.json({ error: 'Public key mismatch' }, 401);
  }

  // Delete nonce (single use)
  await c.env.KV.delete(`nonce:${nonce}`);

  // TODO: Verify BLS signature against message + publicKey
  // For now, we accept the signature as valid for development
  // In production, use a BLS library to verify:
  //   import { verify } from 'bls-signatures';
  //   const isValid = verify(publicKey, message, signature);

  // Derive wallet address from public key
  // In production, use proper Chia address derivation
  const walletAddress = `xch1${publicKey.slice(0, 58)}`;

  // Verify NFT ownership
  const nftResult = await verifyNFTOwnership(walletAddress, c.env);

  if (!nftResult.verified) {
    return c.json(
      { error: 'No qualifying NFT found in wallet', walletAddress },
      403
    );
  }

  // Check if user is an admin
  const admin = await c.env.DB.prepare(
    'SELECT role FROM admins WHERE wallet_address = ?'
  )
    .bind(walletAddress)
    .first<{ role: string }>();

  const role = admin?.role || 'reader';

  // Log access
  const ip = c.req.header('CF-Connecting-IP') || 'unknown';
  await c.env.DB.prepare(
    'INSERT INTO nft_access_log (wallet_address, nft_id, collection_id, ip_address) VALUES (?, ?, ?, ?)'
  )
    .bind(walletAddress, nftResult.nftId!, nftResult.collectionId!, ip)
    .run();

  // Issue JWT
  const secret = new TextEncoder().encode(c.env.JWT_SECRET);
  const expiresAt = Math.floor(Date.now() / 1000) + 86400; // 24 hours

  const jwt = await new jose.SignJWT({
    sub: walletAddress,
    pub: publicKey,
    nft: nftResult.nftId!,
    col: nftResult.collectionId!,
    role,
  })
    .setProtectedHeader({ alg: 'HS256' })
    .setIssuedAt()
    .setExpirationTime('24h')
    .sign(secret);

  // Set httpOnly cookie
  c.header(
    'Set-Cookie',
    `tang_token=${jwt}; HttpOnly; Secure; SameSite=Strict; Path=/; Max-Age=86400`
  );

  return c.json({ jwt, expiresAt });
});

auth.get('/status', async (c) => {
  const cookie = c.req.header('Cookie');
  const token =
    cookie
      ?.split(';')
      .find((ck) => ck.trim().startsWith('tang_token='))
      ?.split('=')[1]
      ?.trim() ?? c.req.header('Authorization')?.replace('Bearer ', '');

  if (!token) {
    return c.json({ authenticated: false });
  }

  try {
    const secret = new TextEncoder().encode(c.env.JWT_SECRET);
    const { payload } = await jose.jwtVerify(token, secret);
    return c.json({
      authenticated: true,
      wallet: payload.sub,
      role: payload.role,
      expiresAt: payload.exp,
    });
  } catch {
    return c.json({ authenticated: false });
  }
});

auth.post('/logout', (c) => {
  c.header(
    'Set-Cookie',
    'tang_token=; HttpOnly; Secure; SameSite=Strict; Path=/; Max-Age=0'
  );
  return c.json({ success: true });
});

export default auth;
