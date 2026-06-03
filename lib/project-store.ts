import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { Project, ProjectData, SmartGoal, FocusSession } from './types';

interface ProjectStore {
  projects: Project[];
  sessions: FocusSession[];

  // Project CRUD
  addProject: (data: ProjectData, goals: { s: string; m: string; a: string; r: string; t: string }[]) => Project;
  getProject: (id: string) => Project | undefined;
  deleteProject: (id: string) => void;

  // Goal CRUD
  addGoal: (projectId: string, goal: Omit<SmartGoal, 'id' | 'project_id' | 'created_at' | 'status'>) => SmartGoal;
  getGoal: (id: string) => SmartGoal | undefined;
  updateGoalStatus: (id: string, status: SmartGoal['status']) => void;
  updateGoal: (id: string, data: Partial<Omit<SmartGoal, 'id' | 'project_id' | 'created_at'>>) => void;
  deleteGoal: (id: string) => void;

  // Session CRUD
  addSession: (goalId: string, duration: number) => FocusSession;
  getSessionsByGoalIds: (goalIds: string[]) => FocusSession[];
}

export const useProjectStore = create<ProjectStore>()(
  persist(
    (set, get) => ({
      projects: [],
      sessions: [],

      addProject: (data, goals) => {
        const projectId = crypto.randomUUID();
        const now = new Date().toISOString();

        const smartGoals: SmartGoal[] = goals
          .filter(g => g.s)
          .map(g => ({
            id: crypto.randomUUID(),
            project_id: projectId,
            s: g.s,
            m: g.m,
            a: g.a,
            r: g.r,
            t: g.t,
            status: 'pending' as const,
            created_at: now,
          }));

        const project: Project = {
          id: projectId,
          user_id: 'local',
          title: data.title,
          context_que: data.context_que,
          context_porque: data.context_porque,
          problem: data.problem,
          scope_no_do: data.scope_no_do,
          definition_of_done: data.definition_of_done,
          tools: data.tools,
          next_action: data.next_action,
          created_at: now,
          smart_goals: smartGoals,
        };

        set(state => ({ projects: [project, ...state.projects] }));
        return project;
      },

      getProject: (id) => {
        return get().projects.find(p => p.id === id);
      },

      deleteProject: (id) => {
        set(state => ({
          projects: state.projects.filter(p => p.id !== id),
          sessions: state.sessions.filter(s => {
            const project = state.projects.find(p => p.id === id);
            const goalIds = project?.smart_goals?.map(g => g.id) || [];
            return !goalIds.includes(s.goal_id);
          }),
        }));
      },

      addGoal: (projectId, goalData) => {
        const goal: SmartGoal = {
          id: crypto.randomUUID(),
          project_id: projectId,
          ...goalData,
          status: 'pending',
          created_at: new Date().toISOString(),
        };

        set(state => ({
          projects: state.projects.map(p =>
            p.id === projectId
              ? { ...p, smart_goals: [...(p.smart_goals || []), goal] }
              : p
          ),
        }));

        return goal;
      },

      getGoal: (id) => {
        for (const project of get().projects) {
          const goal = project.smart_goals?.find(g => g.id === id);
          if (goal) return goal;
        }
        return undefined;
      },

      updateGoalStatus: (id, status) => {
        set(state => ({
          projects: state.projects.map(p => ({
            ...p,
            smart_goals: p.smart_goals?.map(g =>
              g.id === id ? { ...g, status } : g
            ),
          })),
        }));
      },

      updateGoal: (id, data) => {
        set(state => ({
          projects: state.projects.map(p => ({
            ...p,
            smart_goals: p.smart_goals?.map(g =>
              g.id === id ? { ...g, ...data } : g
            ),
          })),
        }));
      },

      deleteGoal: (id) => {
        set(state => ({
          projects: state.projects.map(p => ({
            ...p,
            smart_goals: p.smart_goals?.filter(g => g.id !== id),
          })),
          sessions: state.sessions.filter(s => s.goal_id !== id),
        }));
      },

      addSession: (goalId, duration) => {
        const session: FocusSession = {
          id: crypto.randomUUID(),
          goal_id: goalId,
          duration,
          completed_at: new Date().toISOString(),
        };

        set(state => ({ sessions: [...state.sessions, session] }));
        return session;
      },

      getSessionsByGoalIds: (goalIds) => {
        return get().sessions
          .filter(s => goalIds.includes(s.goal_id))
          .sort((a, b) => new Date(b.completed_at).getTime() - new Date(a.completed_at).getTime());
      },
    }),
    {
      name: 'burger-projects',
    }
  )
);
