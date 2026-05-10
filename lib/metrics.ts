import { FocusSession } from "./types";

export interface ResilienceMetrics {
  activeDays: number;
  effortDensity: number;
}

/**
 * Calculates resilience metrics based on focus sessions.
 * activeDays: Unique calendar days with at least one session.
 * effortDensity: Average focus hours per active day.
 */
export const calculateResilience = (sessions: FocusSession[]): ResilienceMetrics => {
  if (sessions.length === 0) {
    return { activeDays: 0, effortDensity: 0 };
  }

  const daysSet = new Set<string>();
  let totalDurationSeconds = 0;

  sessions.forEach((s) => {
    const date = new Date(s.completed_at).toISOString().split("T")[0];
    daysSet.add(date);
    totalDurationSeconds += s.duration;
  });

  const activeDays = daysSet.size;
  const totalHours = totalDurationSeconds / 3600;
  const effortDensity = activeDays > 0 ? totalHours / activeDays : 0;

  return {
    activeDays,
    effortDensity: parseFloat(effortDensity.toFixed(2)),
  };
};

export const calculateResilienceMetrics = (projects: any[]): ResilienceMetrics => {
  const allSessions: FocusSession[] = projects.flatMap(p => 
    (p.smart_goals || []).flatMap((g: any) => g.focus_sessions || [])
  );
  return calculateResilience(allSessions);
};
