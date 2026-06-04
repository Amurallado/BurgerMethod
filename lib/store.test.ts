import { expect, test, describe, beforeEach } from 'vitest';
import { useTimerStore } from './store';

const resetTimer = () => {
  useTimerStore.setState({
    seconds: 25 * 60,
    isActive: false,
    activeGoalId: null,
    mode: 'pomodoro',
    pomodoroMinutes: 25,
    breakMinutes: 5,
  });
};

describe('Timer configurable durations', () => {
  beforeEach(() => resetTimer());

  test('default pomodoroMinutes is 25', () => {
    expect(useTimerStore.getState().pomodoroMinutes).toBe(25);
  });

  test('default breakMinutes is 5', () => {
    expect(useTimerStore.getState().breakMinutes).toBe(5);
  });

  test('setPomodoroMinutes updates and clamps (5-60)', () => {
    const { setPomodoroMinutes } = useTimerStore.getState();
    setPomodoroMinutes(50);
    expect(useTimerStore.getState().pomodoroMinutes).toBe(50);

    setPomodoroMinutes(100);
    expect(useTimerStore.getState().pomodoroMinutes).toBe(60);

    setPomodoroMinutes(1);
    expect(useTimerStore.getState().pomodoroMinutes).toBe(5);
  });

  test('setBreakMinutes updates and clamps (5-60)', () => {
    const { setBreakMinutes } = useTimerStore.getState();
    setBreakMinutes(15);
    expect(useTimerStore.getState().breakMinutes).toBe(15);

    setBreakMinutes(0);
    expect(useTimerStore.getState().breakMinutes).toBe(5);
  });

  test('reset uses configured minutes', () => {
    const { setPomodoroMinutes, setBreakMinutes } = useTimerStore.getState();
    setPomodoroMinutes(40);
    setBreakMinutes(10);
    useTimerStore.getState().setMode('pomodoro');
    useTimerStore.getState().reset();
    expect(useTimerStore.getState().seconds).toBe(40 * 60);

    useTimerStore.getState().setMode('break');
    useTimerStore.getState().reset();
    expect(useTimerStore.getState().seconds).toBe(10 * 60);
  });

  test('timer persists to localStorage', () => {
    const { setPomodoroMinutes } = useTimerStore.getState();
    setPomodoroMinutes(30);
    const stored = localStorage.getItem('burger-timer');
    expect(stored).not.toBeNull();
    const parsed = JSON.parse(stored!);
    expect(parsed.state.pomodoroMinutes).toBe(30);
  });
});
