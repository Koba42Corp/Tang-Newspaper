import { create } from 'zustand';
import { api } from '@/lib/api-client';

interface AuthState {
  isAuthenticated: boolean;
  wallet: string | null;
  role: string | null;
  isLoading: boolean;
  error: string | null;
  checkAuth: () => Promise<void>;
  login: (publicKey: string, signature: string, nonce: string) => Promise<void>;
  logout: () => Promise<void>;
  clearError: () => void;
  devBypass: () => void;
}

export const useAuthStore = create<AuthState>((set) => ({
  isAuthenticated: false,
  wallet: null,
  role: null,
  isLoading: false,
  error: null,

  checkAuth: async () => {
    set({ isLoading: true });
    try {
      const status = await api.authStatus();
      set({
        isAuthenticated: status.authenticated,
        wallet: status.wallet || null,
        role: status.role || null,
        isLoading: false,
      });
    } catch {
      set({ isAuthenticated: false, wallet: null, role: null, isLoading: false });
    }
  },

  devBypass: () => {
    set({
      isAuthenticated: true,
      wallet: 'xch1dev000000000000000000000000000000000000000000000000000000',
      role: 'admin',
      isLoading: false,
    });
  },

  login: async (publicKey, signature, nonce) => {
    set({ isLoading: true, error: null });
    try {
      await api.verify(publicKey, signature, nonce);
      const status = await api.authStatus();
      set({
        isAuthenticated: true,
        wallet: status.wallet || null,
        role: status.role || null,
        isLoading: false,
      });
    } catch (err) {
      set({
        isLoading: false,
        error: err instanceof Error ? err.message : 'Authentication failed',
      });
    }
  },

  logout: async () => {
    await api.logout();
    set({ isAuthenticated: false, wallet: null, role: null });
  },

  clearError: () => set({ error: null }),
}));
