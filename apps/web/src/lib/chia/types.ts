export interface ChiaProvider {
  isGoby?: boolean;
  request: (args: { method: string; params?: Record<string, unknown> }) => Promise<unknown>;
  on?: (event: string, callback: (...args: unknown[]) => void) => void;
}

declare global {
  interface Window {
    chia?: ChiaProvider;
  }
}

export type WalletType = 'goby' | 'walletconnect' | 'manual';

export interface WalletConnection {
  type: WalletType;
  publicKey: string;
  address?: string;
}
