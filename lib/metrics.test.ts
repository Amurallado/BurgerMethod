import { expect, test, describe } from "vitest";
import { calculateResilience } from "./metrics";
import { FocusSession } from "./types";

describe("calculateResilience", () => {
  test("calculates active days and effort density correctly", () => {
    const sessions: FocusSession[] = [
      { id: "1", goal_id: "g1", duration: 1800, completed_at: "2026-05-10T10:00:00Z" }, // 30m
      { id: "2", goal_id: "g1", duration: 1800, completed_at: "2026-05-10T11:00:00Z" }, // 30m
      { id: "3", goal_id: "g2", duration: 3600, completed_at: "2026-05-09T10:00:00Z" }, // 60m
    ];

    const metrics = calculateResilience(sessions);

    // Active days: May 9 and May 10
    expect(metrics.activeDays).toBe(2);
    // Total hours: (30+30+60) / 60 = 2 hours. Density = 2 / 2 = 1.0
    expect(metrics.effortDensity).toBe(1.0);
  });

  test("handles empty sessions", () => {
    const metrics = calculateResilience([]);
    expect(metrics.activeDays).toBe(0);
    expect(metrics.effortDensity).toBe(0);
  });
});
