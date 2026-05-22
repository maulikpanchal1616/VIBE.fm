import { create } from 'zustand';
import type { ComputedVibeData } from '../services/analytics';

interface VibeStore {
  activeTab: 'overview' | 'heatmap' | 'radar' | 'customizer' | 'profile' | 'settings';
  range: 'short_term' | 'medium_term' | 'long_term';
  isDemoMode: boolean;
  vibeData: ComputedVibeData | null;
  loading: boolean;
  error: string | null;
  
  // Actions
  setTab: (tab: 'overview' | 'heatmap' | 'radar' | 'customizer' | 'profile' | 'settings') => void;
  setRange: (range: 'short_term' | 'medium_term' | 'long_term') => void;
  setDemoMode: (isDemo: boolean) => void;
  setVibeData: (data: ComputedVibeData | null) => void;
  fetchStats: (forceRefresh?: boolean) => Promise<void>;
}

const getInitialDemoMode = (): boolean => {
  if (typeof window === 'undefined') return true;
  const cookies = document.cookie || '';
  const hasRealSession = cookies.includes('vibe_session_user_id') && !cookies.includes('vibe_session_user_id=sandbox_user');
  if (hasRealSession) {
    return false;
  }
  const stored = window.localStorage.getItem('vibe_is_demo');
  return stored !== null ? stored === 'true' : true;
};

export const useVibeStore = create<VibeStore>((set, get) => ({
  activeTab: 'overview',
  range: 'short_term',
  isDemoMode: getInitialDemoMode(), // Auto-detect real OAuth sessions on launch!
  vibeData: null,
  loading: false,
  error: null,

  setTab: (tab) => set({ activeTab: tab }),
  
  setRange: (range) => {
    set({ range });
    // Refetch statistics for the new range
    get().fetchStats();
  },
  
  setDemoMode: (isDemoMode) => {
    set({ isDemoMode });
    // LocalStorage sync
    if (typeof window !== 'undefined') {
      window.localStorage.setItem('vibe_is_demo', isDemoMode.toString());
    }
    if (isDemoMode) {
      set({ error: null });
    } else {
      // Trigger live refetch
      get().fetchStats();
    }
  },

  setVibeData: (vibeData) => set({ vibeData }),

  fetchStats: async (forceRefresh = false) => {
    const { range, isDemoMode } = get();
    
    // If Demo Mode, let the UI utilize fallback local mocks
    if (isDemoMode) {
      set({ loading: true, error: null });
      try {
        // Dynamically import mock generator on client
        const { getLocalMockData } = await import('../hooks/useMockData');
        const data = getLocalMockData(range);
        set({ vibeData: data, loading: false });
      } catch (err: any) {
        set({ error: err.message, loading: false });
      }
      return;
    }

    // Otherwise, fetch from our secure NextJS endpoint
    set({ loading: true, error: null });
    try {
      const res = await fetch(`/api/stats?range=${range}${forceRefresh ? '&refresh=true' : ''}`);
      
      if (res.status === 401) {
        // Session expired or unauthenticated
        set({ 
          error: 'No active Spotify connection. Please connect your Spotify account in Settings.', 
          loading: false,
          vibeData: null
        });
        return;
      }

      if (!res.ok) {
        const errorData = await res.json();
        throw new Error(errorData.details || 'Failed to fetch listening statistics.');
      }

      const data = await res.json();
      set({ vibeData: data, loading: false });
    } catch (err: any) {
      console.error('[Store Fetch Error]', err);
      set({ error: err.message || 'Failed to connect to Spotify API. Check settings.', loading: false });
    }
  }
}));
