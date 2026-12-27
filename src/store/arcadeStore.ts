import { create } from 'zustand';

const STORAGE_KEY = 'arcadepop_state_v1';

interface PersistedState {
  xp: number;
  streak: number;
  userId: string;
  playerName: string;
}

interface ArcadeState extends PersistedState {
  addXp: (amount: number) => void;
  setUser: (userId: string, playerName: string) => void;
}

function generateFallbackUserId() {
  return `player-${Math.floor(100000 + Math.random() * 900000)}`;
}

function loadInitialState(): PersistedState {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as Partial<PersistedState>;
      return {
        xp: typeof parsed.xp === 'number' ? parsed.xp : 2480,
        streak: typeof parsed.streak === 'number' ? parsed.streak : 14,
        userId: typeof parsed.userId === 'string' && parsed.userId ? parsed.userId : generateFallbackUserId(),
        playerName: typeof parsed.playerName === 'string' && parsed.playerName ? parsed.playerName : 'PlayerOne',
      };
    }
  } catch {
    // Fallback when storage is unavailable
  }
  return {
    xp: 2480,
    streak: 14,
    userId: generateFallbackUserId(),
    playerName: 'PlayerOne',
  };
}

function persistState(state: PersistedState) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch {
    // Ignore storage write errors
  }
}

const initial = loadInitialState();
persistState(initial);

export const useArcadeStore = create<ArcadeState>((set) => ({
  ...initial,
  addXp: (amount) =>
    set((state) => {
      const next: PersistedState = {
        xp: state.xp + amount,
        streak: state.streak,
        userId: state.userId,
        playerName: state.playerName,
      };
      persistState(next);
      return { xp: next.xp };
    }),
  setUser: (userId, playerName) =>
    set((state) => {
      const next: PersistedState = {
        xp: state.xp,
        streak: state.streak,
        userId,
        playerName,
      };
      persistState(next);
      return { userId, playerName };
    }),
}));
