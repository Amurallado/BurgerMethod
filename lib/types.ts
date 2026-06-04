export interface Project {
  id: string;
  user_id: string;
  title: string;
  context_que?: string;
  context_porque?: string;
  context_para?: string;
  context_donde?: string;
  problem?: string;
  scope_no_do?: string;
  definition_of_done?: string;
  tools?: string[];
  next_action?: string;
  created_at: string;
  smart_goals?: SmartGoal[];
}

export type ProjectData = {
  id?: string;
  title: string;
  context_que: string;
  context_porque: string;
  problem: string;
  scope_no_do: string;
  definition_of_done: string;
  tools: string[];
  next_action: string;
};

export interface Task {
  id: string;
  label: string;
  completed: boolean;
  created_at: string;
}

export interface SmartGoal {
  id: string;
  project_id: string;
  s?: string;
  m?: string;
  a?: string;
  r?: string;
  t?: string;
  status: 'pending' | 'completed' | 'in_progress';
  created_at: string;
  completed_at?: string;
  tasks: Task[];
}

export interface FocusSession {
  id: string;
  goal_id: string;
  duration: number;
  completed_at: string;
}
