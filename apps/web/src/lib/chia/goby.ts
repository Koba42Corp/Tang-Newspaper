import type { WalletConnection } from './types';

export function detectGoby(): boolean {
  return (
    typeof window !== 'undefined' &&
    typeof window.chia !== 'undefined' &&
    window.chia?.isGoby === true
  );
}

export async function connectGoby(): Promise<WalletConnection> {
  if (!detectGoby()) {
    throw new Error('Goby wallet not detected');
  }

  const chia = window.chia!;

  // Request connection
  await chia.request({ method: 'connect' });

  // Get public keys
  const response = (await chia.request({
    method: 'getPublicKeys',
  })) as string[];

  if (!response || response.length === 0) {
    throw new Error('No public keys returned from Goby');
  }

  const publicKey = response[0];

  return {
    type: 'goby',
    publicKey,
  };
}

export async function signWithGoby(
  message: string,
  publicKey: string
): Promise<string> {
  if (!detectGoby()) {
    throw new Error('Goby wallet not detected');
  }

  const chia = window.chia!;

  const response = (await chia.request({
    method: 'signMessage',
    params: {
      message,
      publicKey,
    },
  })) as string;

  return response;
}
