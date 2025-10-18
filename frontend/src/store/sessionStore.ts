import { create } from 'zustand';
import { persist } from 'zustand/middleware';

export type Persona = 'manager' | 'peer' | 'exec' | 'vendor';
export type Goal = 'influence' | 'negotiation' | 'clarity' | 'empathy' | 'strategy';
export type Tone = 'direct' | 'diplomatic' | 'data';

export interface SessionState {
  goals: Goal[]; // Changed from single goal to array
  persona: Persona;
  selectedThemes: string[]; // Theme IDs
  warmup: {
    objective: string;
    risk: string;
    ask: string;
  };
  blufPreview: string;
  recommendations: Array<{
    id: string;
    label: string;
    category: string;
    lastUpdated: string;
  }>;
  live: {
    transcript: string;
    tone: Tone;
    nudgeBudget: number;
    autoClean: {
      fillers: boolean;
      hedges: boolean;
      rambles: boolean;
    };
  };
  debrief: {
    wins: string[];
    opps: string[];
    practice: string[];
    deltas: Record<string, number>;
    personaMatch: number;
  };
  drafts: string[];
  startedAt: string;
  lastUpdated: string;
}

interface SessionStore extends SessionState {
  reset: () => void;
  resume: () => SessionState;
  decrementNudges: () => void;
  appendDraft: (draft: string) => void;
  setGoals: (goals: Goal[]) => void;
  setPersona: (persona: Persona) => void;
  setSelectedThemes: (themes: string[]) => void;
  setWarmup: (warmup: Partial<SessionState['warmup']>) => void;
  setBlufPreview: (preview: string) => void;
  setLive: (live: Partial<SessionState['live']>) => void;
  setDebrief: (debrief: Partial<SessionState['debrief']>) => void;
}

const initialState: SessionState = {
  goals: [],
  persona: 'peer',
  selectedThemes: [],
  warmup: {
    objective: '',
    risk: '',
    ask: '',
  },
  blufPreview: '',
  recommendations: [],
  live: {
    transcript: '',
    tone: 'direct',
    nudgeBudget: 6,
    autoClean: {
      fillers: true,
      hedges: true,
      rambles: false,
    },
  },
  debrief: {
    wins: [],
    opps: [],
    practice: [],
    deltas: {},
    personaMatch: 0,
  },
  drafts: [],
  startedAt: new Date().toISOString(),
  lastUpdated: new Date().toISOString(),
};

export const useSessionStore = create<SessionStore>()(
  persist(
    (set, get) => ({
      ...initialState,

      reset: () => set({ 
        ...initialState,
        startedAt: new Date().toISOString(),
        lastUpdated: new Date().toISOString(),
      }),

      resume: () => get(),

      decrementNudges: () =>
        set((state) => ({
          live: {
            ...state.live,
            nudgeBudget: Math.max(0, state.live.nudgeBudget - 1),
          },
          lastUpdated: new Date().toISOString(),
        })),

      appendDraft: (draft: string) =>
        set((state) => ({
          drafts: [...state.drafts, draft],
          lastUpdated: new Date().toISOString(),
        })),

      setGoals: (goals: Goal[]) => set({ goals, lastUpdated: new Date().toISOString() }),

      setPersona: (persona: Persona) => set({ persona, lastUpdated: new Date().toISOString() }),

      setSelectedThemes: (selectedThemes: string[]) => set({ selectedThemes, lastUpdated: new Date().toISOString() }),

      setWarmup: (warmup: Partial<SessionState['warmup']>) =>
        set((state) => ({
          warmup: { ...state.warmup, ...warmup },
          lastUpdated: new Date().toISOString(),
        })),

      setBlufPreview: (blufPreview: string) => set({ blufPreview, lastUpdated: new Date().toISOString() }),

      setLive: (live: Partial<SessionState['live']>) =>
        set((state) => ({
          live: { ...state.live, ...live },
          lastUpdated: new Date().toISOString(),
        })),

      setDebrief: (debrief: Partial<SessionState['debrief']>) =>
        set((state) => ({
          debrief: { ...state.debrief, ...debrief },
          lastUpdated: new Date().toISOString(),
        })),
    }),
    {
      name: 'strategy-coach-session',
    }
  )
);
