import type { Env } from '../types/env';

interface NFTVerifyResult {
  verified: boolean;
  nftId?: string;
  collectionId?: string;
}

export async function verifyNFTOwnership(
  walletAddress: string,
  env: Env
): Promise<NFTVerifyResult> {
  const requiredCollection = env.REQUIRED_NFT_COLLECTION;

  // Check cached allowlist first
  const cached = await env.KV.get(`nft_verified:${walletAddress}`);
  if (cached) {
    const data = JSON.parse(cached);
    return { verified: true, nftId: data.nftId, collectionId: data.collectionId };
  }

  try {
    // Query spacescan.io NFT indexer
    const resp = await fetch(
      `${env.CHIA_INDEXER_URL}/api/nft/address/${walletAddress}?page=1&count=50`,
      { headers: { Accept: 'application/json' } }
    );

    if (!resp.ok) {
      console.error(`NFT indexer returned ${resp.status}`);
      return { verified: false };
    }

    const data = (await resp.json()) as {
      nfts?: Array<{ nft_id: string; collection_id: string }>;
    };

    const match = data.nfts?.find(
      (nft) => nft.collection_id === requiredCollection
    );

    if (match) {
      // Cache verification for 1 hour
      await env.KV.put(
        `nft_verified:${walletAddress}`,
        JSON.stringify({ nftId: match.nft_id, collectionId: match.collection_id }),
        { expirationTtl: 3600 }
      );

      return {
        verified: true,
        nftId: match.nft_id,
        collectionId: match.collection_id,
      };
    }

    return { verified: false };
  } catch (err) {
    console.error('NFT verification failed:', err);
    return { verified: false };
  }
}
