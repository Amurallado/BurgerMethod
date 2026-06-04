import { describe, it, expect } from 'vitest';
import type { Task, SmartGoal } from './types';

describe('Task interface', () => {
  it('should have id, label, completed, and created_at fields', () => {
    const task: Task = {
      id: '1',
      label: 'Do something',
      completed: false,
      created_at: '2026-01-01T00:00:00Z',
    };

    expect(task.id).toBe('1');
    expect(task.label).toBe('Do something');
    expect(task.completed).toBe(false);
    expect(task.created_at).toBe('2026-01-01T00:00:00Z');
  });
});

describe('SmartGoal interface', () => {
  it('should include a tasks array of Task items', () => {
    const goal: SmartGoal = {
      id: 'g1',
      project_id: 'p1',
      status: 'pending',
      created_at: '2026-01-01T00:00:00Z',
      tasks: [
        {
          id: 't1',
          label: 'First task',
          completed: false,
          created_at: '2026-01-01T00:00:00Z',
        },
      ],
    };

    expect(goal.tasks).toHaveLength(1);
    expect(goal.tasks[0].label).toBe('First task');
  });

  it('should support optional completed_at field', () => {
    const goal: SmartGoal = {
      id: 'g2',
      project_id: 'p1',
      status: 'completed',
      created_at: '2026-01-01T00:00:00Z',
      completed_at: '2026-01-02T00:00:00Z',
      tasks: [],
    };

    expect(goal.completed_at).toBe('2026-01-02T00:00:00Z');
  });

  it('should allow completed_at to be undefined', () => {
    const goal: SmartGoal = {
      id: 'g3',
      project_id: 'p1',
      status: 'in_progress',
      created_at: '2026-01-01T00:00:00Z',
      tasks: [],
    };

    expect(goal.completed_at).toBeUndefined();
  });
});
