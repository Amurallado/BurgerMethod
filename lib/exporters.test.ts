import { expect, test, describe } from "vitest";
import { formatTodoist, formatObsidian, parseObsidian } from "./exporters";
import { Project, SmartGoal, FocusSession } from "./types";

test("formatTodoist formats goal correctly", () => {
  const goal: SmartGoal = {
    id: "1",
    project_id: "p1",
    s: "Build MVP",
    m: "Working prototype",
    a: "Yes",
    r: "Critical",
    t: "By Friday",
    status: "pending",
    created_at: new Date().toISOString()
  };

  const output = formatTodoist(goal);
  expect(output).toContain("Build MVP");
  expect(output).toContain("- Specific: Build MVP");
  expect(output).toContain("- Time-bound: By Friday");
});

test("formatObsidian formats project correctly", () => {
  const project: Project = {
    id: "p1",
    user_id: "u1",
    title: "Awesome App",
    context_que: "A burger app",
    context_porque: "Hungry",
    context_para: "Eat",
    context_donde: "Home",
    created_at: new Date().toISOString()
  };

  const goals: SmartGoal[] = [
    {
      id: "g1",
      project_id: "p1",
      s: "Goal 1",
      m: "M1",
      a: "A1",
      r: "R1",
      t: "T1",
      status: "completed",
      created_at: new Date().toISOString()
    }
  ];

  const sessions: FocusSession[] = [
    {
      id: "s1",
      goal_id: "g1",
      duration: 1500, // 25 mins
      completed_at: new Date().toISOString()
    }
  ];

  const output = formatObsidian(project, goals, sessions);
  expect(output).toContain("# Awesome App");
  expect(output).toContain("## Context");
  expect(output).toContain("- **Qué:** A burger app");
  expect(output).toContain("## SMART Goals");
  expect(output).toContain("- [x] **Goal 1**");
  expect(output).toContain("## Focus Sessions");
  expect(output).toContain("25 mins (Goal 1)");
});

describe("parseObsidian", () => {
  test("parses obsidian markdown correctly", () => {
    const markdown = `
# My New Project

## Context
- **Qué:** Testing import
- **Por qué:** Need data
- **Para qué:** Efficiency
- **Dónde:** Office

## SMART Goals
- [ ] **First Goal**
    - **M:** Metric 1
    - **A:** Achievable 1
    - **R:** Relevant 1
    - **T:** Time 1
- [x] **Second Goal**
    - **M:** Metric 2
    - **A:** Achievable 2
    - **R:** Relevant 2
    - **T:** Time 2
`;

    const { project, goals } = parseObsidian(markdown);

    expect(project.title).toBe("My New Project");
    expect(project.context_que).toBe("Testing import");
    expect(project.context_porque).toBe("Need data");
    
    expect(goals).toHaveLength(2);
    expect(goals[0].s).toBe("First Goal");
    expect(goals[0].m).toBe("Metric 1");
    expect(goals[1].s).toBe("Second Goal");
    expect(goals[1].status).toBe("completed");
  });
});
