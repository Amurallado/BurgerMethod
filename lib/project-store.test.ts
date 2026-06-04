import { expect, test, describe, beforeEach } from "vitest";
import { useProjectStore } from "./project-store";

const resetStore = () => useProjectStore.setState({ projects: [], sessions: [] });

describe("Task CRUD", () => {
  beforeEach(() => resetStore());

  test("addTask creates task and attaches to goal", () => {
    const { addProject, addTask, getProject } = useProjectStore.getState();
    const project = addProject(
      { title: "Test", context_que: "", context_porque: "", problem: "", scope_no_do: "", definition_of_done: "", tools: [], next_action: "" },
      [{ s: "Goal 1", m: "", a: "", r: "", t: "" }]
    );
    const goal = project.smart_goals![0];

    const task = addTask(goal.id, "First task");
    const proj = getProject(project.id)!;
    const g = proj.smart_goals!.find(g => g.id === goal.id)!;

    expect(g.tasks).toHaveLength(1);
    expect(g.tasks[0].label).toBe("First task");
    expect(g.tasks[0].completed).toBe(false);
    expect(task.id).toBeDefined();
  });

  test("toggleTask marks task completed", () => {
    const { addProject, addTask, toggleTask, getProject } = useProjectStore.getState();
    const project = addProject(
      { title: "Test", context_que: "", context_porque: "", problem: "", scope_no_do: "", definition_of_done: "", tools: [], next_action: "" },
      [{ s: "Goal 1", m: "", a: "", r: "", t: "" }]
    );
    const goal = project.smart_goals![0];
    const task = addTask(goal.id, "Task to toggle");

    toggleTask(goal.id, task.id);
    let g = getProject(project.id)!.smart_goals!.find(g => g.id === goal.id)!;
    expect(g.tasks[0].completed).toBe(true);

    toggleTask(goal.id, task.id);
    g = getProject(project.id)!.smart_goals!.find(g => g.id === goal.id)!;
    expect(g.tasks[0].completed).toBe(false);
  });

  test("deleteTask removes task from goal", () => {
    const { addProject, addTask, deleteTask, getProject } = useProjectStore.getState();
    const project = addProject(
      { title: "Test", context_que: "", context_porque: "", problem: "", scope_no_do: "", definition_of_done: "", tools: [], next_action: "" },
      [{ s: "Goal 1", m: "", a: "", r: "", t: "" }]
    );
    const goal = project.smart_goals![0];
    const task = addTask(goal.id, "To delete");

    deleteTask(goal.id, task.id);
    const g = getProject(project.id)!.smart_goals!.find(g => g.id === goal.id)!;
    expect(g.tasks).toHaveLength(0);
  });

  test("updateTask changes label", () => {
    const { addProject, addTask, updateTask, getProject } = useProjectStore.getState();
    const project = addProject(
      { title: "Test", context_que: "", context_porque: "", problem: "", scope_no_do: "", definition_of_done: "", tools: [], next_action: "" },
      [{ s: "Goal 1", m: "", a: "", r: "", t: "" }]
    );
    const goal = project.smart_goals![0];
    const task = addTask(goal.id, "Old label");

    updateTask(goal.id, task.id, "New label");
    const g = getProject(project.id)!.smart_goals!.find(g => g.id === goal.id)!;
    expect(g.tasks[0].label).toBe("New label");
  });

  test("getPendingTasks returns only incomplete tasks", () => {
    const { addProject, addTask, toggleTask, getPendingTasks } = useProjectStore.getState();
    const project = addProject(
      { title: "Test", context_que: "", context_porque: "", problem: "", scope_no_do: "", definition_of_done: "", tools: [], next_action: "" },
      [{ s: "Goal 1", m: "", a: "", r: "", t: "" }]
    );
    const goal = project.smart_goals![0];
    addTask(goal.id, "Task 1");
    const t2 = addTask(goal.id, "Task 2");
    toggleTask(goal.id, t2.id);

    const pending = getPendingTasks(goal.id);
    expect(pending).toHaveLength(1);
    expect(pending[0].label).toBe("Task 1");
  });
});

describe("Auto-complete goal when all tasks done", () => {
  beforeEach(() => resetStore());

  test("completing last task marks goal completed with completed_at", () => {
    const { addProject, addTask, toggleTask, getProject } = useProjectStore.getState();
    const project = addProject(
      { title: "Test", context_que: "", context_porque: "", problem: "", scope_no_do: "", definition_of_done: "", tools: [], next_action: "" },
      [{ s: "Goal 1", m: "", a: "", r: "", t: "" }]
    );
    const goal = project.smart_goals![0];
    const t1 = addTask(goal.id, "Task 1");
    const t2 = addTask(goal.id, "Task 2");

    toggleTask(goal.id, t1.id);
    let g = getProject(project.id)!.smart_goals!.find(g => g.id === goal.id)!;
    expect(g.status).toBe("pending");

    toggleTask(goal.id, t2.id);
    g = getProject(project.id)!.smart_goals!.find(g => g.id === goal.id)!;
    expect(g.status).toBe("completed");
    expect(g.completed_at).toBeDefined();
  });

  test("uncompleting a task in completed goal reverts to in_progress", () => {
    const { addProject, addTask, toggleTask, getProject } = useProjectStore.getState();
    const project = addProject(
      { title: "Test", context_que: "", context_porque: "", problem: "", scope_no_do: "", definition_of_done: "", tools: [], next_action: "" },
      [{ s: "Goal 1", m: "", a: "", r: "", t: "" }]
    );
    const goal = project.smart_goals![0];
    const t1 = addTask(goal.id, "Only task");
    toggleTask(goal.id, t1.id);

    let g = getProject(project.id)!.smart_goals!.find(g => g.id === goal.id)!;
    expect(g.status).toBe("completed");

    toggleTask(goal.id, t1.id);
    g = getProject(project.id)!.smart_goals!.find(g => g.id === goal.id)!;
    expect(g.status).toBe("in_progress");
    expect(g.completed_at).toBeUndefined();
  });
});
