import { api } from '@/lib/api-client';
import type { WalletConnection } from './types';
import { connectGoby, signWithGoby, detectGoby } from './goby';

export async function connectWallet(): Promise<WalletConnection> {
  // Try Goby first
  if (detectGoby()) {
    return connectGoby();
  }

  // TODO: Add WalletConnect support
  // For now, throw if no wallet detected
  throw new Error(
    'No Chia wallet detected. Please install Goby wallet extension or use manual verification.'
  );
}

export async function authenticateWithWallet(
  connection: WalletConnection
): Promise<{ jwt: string; expiresAt: number }> {
  // Step 1: Get challenge from server
  const { nonce, message } = await api.challenge(connection.publicKey);

  // Step 2: Sign the challenge with wallet
  let signature: string;

  switch (connection.type) {
    case 'goby':
      signature = await signWithGoby(message, connection.publicKey);
      break;
    case 'manual':
      // Manual signature should already be provided
      throw new Error('Manual verification requires signature to be provided');
    default:
      throw new Error(`Unsupported wallet type: ${connection.type}`);
  }

  // Step 3: Verify with server (also checks NFT ownership)
  return api.verify(connection.publicKey, signature, nonce);
}
