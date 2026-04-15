export interface Env {
  DB: D1Database;
  KV: KVNamespace;
  MEDIA: R2Bucket;
  JWT_SECRET: string;
  REQUIRED_NFT_COLLECTION: string;
  CHIA_INDEXER_URL: string;
  CORS_ORIGIN: string;
}
