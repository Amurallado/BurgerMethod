import { describe, it, expect } from 'vitest';
import { calculateResilienceMetrics } from './metrics';

describe('calculateResilienceMetrics', () => {
  it('calculates total active days and effort density correctly', () => {
    const projects = [
      { 
        created_at: '2026-05-01T00:00:00Z', 
        smart_goals: [
          { 
            focus_sessions: [
              { duration: 30, completed_at: '2026-05-01T10:00:00Z' },
              { duration: 30, completed_at: '2026-05-02T10:00:00Z' }
            ] 
          }
        ]
      }
    ];
    // Mock today as 2026-05-10
    const today = new Date('2026-05-10T00:00:00Z');
    
    const result = calculateResilienceMetrics(projects as any, today);
    
    // 2 unique days (May 1 and May 2)
    expect(result.activeDays).toBe(2);
    // 60 total mins / 10 days (May 1 to May 10 inclusive) = 6
    expect(result.effortDensity).toBe(6);
  });

  it('handles empty projects array', () => {
    const today = new Date('2026-05-10T00:00:00Z');
    const result = calculateResilienceMetrics([], today);
    expect(result.activeDays).toBe(0);
    expect(result.effortDensity).toBe(0);
  });
});
