import { create } from 'zustand';

interface UIState {
  isPageTurning: boolean;
  showSectionNav: boolean;
  showConnectModal: boolean;
  turnDirection: 'left' | 'right' | null;
  turnProgress: number;

  setPageTurning: (turning: boolean) => void;
  setTurnDirection: (dir: 'left' | 'right' | null) => void;
  setTurnProgress: (progress: number) => void;
  toggleSectionNav: () => void;
  setShowConnectModal: (show: boolean) => void;
}

export const useUIStore = create<UIState>((set) => ({
  isPageTurning: false,
  showSectionNav: false,
  showConnectModal: false,
  turnDirection: null,
  turnProgress: 0,

  setPageTurning: (turning) => set({ isPageTurning: turning }),
  setTurnDirection: (dir) => set({ turnDirection: dir }),
  setTurnProgress: (progress) => set({ turnProgress: progress }),
  toggleSectionNav: () =>
    set((state) => ({ showSectionNav: !state.showSectionNav })),
  setShowConnectModal: (show) => set({ showConnectModal: show }),
}));
