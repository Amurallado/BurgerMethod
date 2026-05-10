import { create } from 'zustand';

type TimerMode = 'pomodoro' | 'break';

interface TimerState {
  seconds: number;
  isActive: boolean;
  activeGoalId: string | null;
  mode: TimerMode;
  start: (goalId: string) => void;
  pause: () => void;
  reset: () => void;
  tick: () => void;
  setMode: (mode: TimerMode) => void;
}

const POMODORO_SECONDS = 25 * 60;
const BREAK_SECONDS = 5 * 60;

export const useTimerStore = create<TimerState>((set, get) => ({
  seconds: POMODORO_SECONDS,
  isActive: false,
  activeGoalId: null,
  mode: 'pomodoro',

  start: (goalId) => set({ isActive: true, activeGoalId: goalId }),
  
  pause: () => set({ isActive: false }),
  
  reset: () => {
    const { mode } = get();
    set({
      seconds: mode === 'pomodoro' ? POMODORO_SECONDS : BREAK_SECONDS,
      isActive: false,
      activeGoalId: null,
    });
  },

  tick: () => {
    const { seconds, isActive } = get();
    if (isActive && seconds > 0) {
      set({ seconds: seconds - 1 });
    } else if (isActive && seconds === 0) {
      set({ isActive: false });
      // In a real app, we might trigger a notification or auto-switch to break
    }
  },

  setMode: (mode) => set({ 
    mode, 
    seconds: mode === 'pomodoro' ? POMODORO_SECONDS : BREAK_SECONDS,
    isActive: false 
  }),
}));
