import { create } from 'zustand';
import { persist } from 'zustand/middleware';

type TimerMode = 'pomodoro' | 'break';

interface TimerState {
  seconds: number;
  isActive: boolean;
  activeGoalId: string | null;
  mode: TimerMode;
  pomodoroMinutes: number;
  breakMinutes: number;
  start: (goalId: string) => void;
  pause: () => void;
  reset: () => void;
  tick: () => void;
  setMode: (mode: TimerMode) => void;
  setPomodoroMinutes: (minutes: number) => void;
  setBreakMinutes: (minutes: number) => void;
}

const clamp = (n: number, min: number, max: number) => Math.max(min, Math.min(max, n));

export const useTimerStore = create<TimerState>()(
  persist(
    (set, get) => ({
      seconds: 25 * 60,
      isActive: false,
      activeGoalId: null,
      mode: 'pomodoro',
      pomodoroMinutes: 25,
      breakMinutes: 5,

      start: (goalId) => set({ isActive: true, activeGoalId: goalId }),

      pause: () => set({ isActive: false }),

      reset: () => {
        const { mode, pomodoroMinutes, breakMinutes } = get();
        set({
          seconds: mode === 'pomodoro' ? pomodoroMinutes * 60 : breakMinutes * 60,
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
        }
      },

      setMode: (mode) => set({
        mode,
        seconds: mode === 'pomodoro'
          ? get().pomodoroMinutes * 60
          : get().breakMinutes * 60,
        isActive: false,
      }),

      setPomodoroMinutes: (minutes) => {
        const clamped = clamp(minutes, 5, 60);
        set({ pomodoroMinutes: clamped });
        const { mode } = get();
        if (mode === 'pomodoro' && !get().isActive) {
          set({ seconds: clamped * 60 });
        }
      },

      setBreakMinutes: (minutes) => {
        const clamped = clamp(minutes, 5, 60);
        set({ breakMinutes: clamped });
        const { mode } = get();
        if (mode === 'break' && !get().isActive) {
          set({ seconds: clamped * 60 });
        }
      },
    }),
    { name: 'burger-timer' }
  )
);
