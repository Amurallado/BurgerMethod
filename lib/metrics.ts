export function calculateResilienceMetrics(projects: any[], today: Date = new Date()) {
  if (!projects || projects.length === 0) {
    return { activeDays: 0, effortDensity: 0 };
  }

  const sessions = projects.flatMap(p => 
    p.smart_goals?.flatMap((g: any) => g.focus_sessions || []) || []
  );
  
  // Unique dates from completed_at (YYYY-MM-DD)
  const activeDays = new Set(
    sessions.map(s => new Date(s.completed_at).toISOString().split('T')[0])
  ).size;
  
  const totalMinutes = sessions.reduce((acc, s) => acc + s.duration, 0);
  
  // Find earliest project creation date
  const projectDates = projects.map(p => new Date(p.created_at).getTime());
  const earliestDate = new Date(Math.min(...projectDates));
  
  // Calculate days since inception (inclusive of start day)
  const diffTime = today.getTime() - earliestDate.getTime();
  const totalDays = Math.max(1, Math.floor(diffTime / (1000 * 60 * 60 * 24)) + 1);
  
  return {
    activeDays,
    effortDensity: Math.round(totalMinutes / totalDays)
  };
}
