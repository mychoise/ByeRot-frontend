import { create } from 'zustand';

const STORAGE_KEY = 'arcadepop_state_v1';

interface ArcadeState {
  xp: number;
  streak: number;
  addXp: (amount: number) => void;
}

function loadInitialState(): { xp: number; streak: number } {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as Partial<{ xp: number; streak: number }>;
      return {
        xp: typeof parsed.xp === 'number' ? parsed.xp : 2480,
        streak: typeof parsed.streak === 'number' ? parsed.streak : 14,
      };
    }
  } catch {
    // Fallback to default values when storage is unavailable
  }
  return { xp: 2480, streak: 14 };
}

function persistState(xp: number, streak: number) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify({ xp, streak }));
  } catch {
    // Ignore storage write errors
  }
}

const initial = loadInitialState();

export const useArcadeStore = create<ArcadeState>((set) => ({
  xp: initial.xp,
  streak: initial.streak,
  addXp: (amount) =>
    set((state) => {
      const nextXp = state.xp + amount;
      persistState(nextXp, state.streak);
      return { xp: nextXp };
    }),
}));
