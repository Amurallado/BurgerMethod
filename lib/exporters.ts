import { Project, SmartGoal, FocusSession, ProjectData } from './types';

/**
 * Formats a SMART goal for Todoist.
 */
export const formatTodoist = (goal: SmartGoal): string => {
  return `${goal.s || 'Untitled Goal'}\n` +
    `SMART Details:\n` +
    `- Specific: ${goal.s || 'N/A'}\n` +
    `- Measurable: ${goal.m || 'N/A'}\n` +
    `- Achievable: ${goal.a || 'N/A'}\n` +
    `- Relevant: ${goal.r || 'N/A'}\n` +
    `- Time-bound: ${goal.t || 'N/A'}`;
};

/**
 * Formats project data for Obsidian (PARA-compatible).
 */
export const formatObsidian = (
  project: Partial<Project>,
  goals: Partial<SmartGoal>[],
  sessions: FocusSession[] = []
): string => {
  const date = new Date().toLocaleDateString();
  
  let markdown = `# ${project.title || 'Untitled Project'}\n\n`;
  
  markdown += `## Context\n`;
  markdown += `- **Qué:** ${project.context_que || 'N/A'}\n`;
  markdown += `- **Por qué:** ${project.context_porque || 'N/A'}\n`;
  markdown += `- **Para qué:** ${project.context_para || 'N/A'}\n`;
  markdown += `- **Dónde:** ${project.context_donde || 'N/A'}\n\n`;

  markdown += `## SMART Goals\n`;
  goals.forEach((goal, i) => {
    const status = goal.status === 'completed' ? 'x' : ' ';
    markdown += `- [${status}] **${goal.s || `Goal ${i + 1}`}**\n`;
    markdown += `    - **M:** ${goal.m || 'N/A'}\n`;
    markdown += `    - **A:** ${goal.a || 'N/A'}\n`;
    markdown += `    - **R:** ${goal.r || 'N/A'}\n`;
    markdown += `    - **T:** ${goal.t || 'N/A'}\n`;
  });
  
  if (sessions.length > 0) {
    markdown += `\n## Focus Sessions\n`;
    sessions.forEach(session => {
      const sessionDate = new Date(session.completed_at).toLocaleString();
      const goal = goals.find(g => g.id === session.goal_id);
      const goalTitle = goal ? goal.s : 'Unknown Goal';
      markdown += `- ${sessionDate}: ${Math.round(session.duration / 60)} mins (${goalTitle})\n`;
    });
  }

  markdown += `\n---\nExported from Productivity Flow on ${date}`;
  return markdown;
};

/**
 * Generates exact Obsidian Markdown from Hybrid Wizard data.
 */
export function generateObsidianMarkdown(project: ProjectData, goals: any[]): string {
  const date = new Date().toLocaleDateString();
  const goalsList = goals.map(g => `- [ ] ${g.s} (${g.t})`).join('\n');
  return `### Proyecto · ${project.title}

## 🎯 Intención
${project.context_que}

## 💡 Motivación
${project.context_porque}

## 🧩 Problema que resuelve
${project.problem}

## 🚫 Alcance (NO hacer)
${project.scope_no_do}

## ✅ Definición de hecho
${project.definition_of_done}

## ⏭️ Próxima acción
${project.next_action}

## 🛠️ Herramientas
${project.tools.map(t => `- ${t}`).join('\n')}

## 📅 Fecha de creación
${date}

---
### 📝 Action Points
${goalsList}`;
}

/**
 * Parses Obsidian Markdown back into Project and SmartGoals.
 */
export const parseObsidian = (markdown: string): { project: Partial<Project>, goals: Partial<SmartGoal>[] } => {
  const project: Partial<Project> = {};
  const goals: Partial<SmartGoal>[] = [];

  const lines = markdown.split('\n');
  let currentGoal: Partial<SmartGoal> | null = null;

  lines.forEach(line => {
    // Title
    const titleMatch = line.match(/^#\s+(.+)$/);
    if (titleMatch) project.title = titleMatch[1].trim();

    // Context
    const queMatch = line.match(/-\s+\*\*Qué:\*\*\s+(.+)$/);
    if (queMatch) project.context_que = queMatch[1].trim();
    const porQueMatch = line.match(/-\s+\*\*Por qué:\*\*\s+(.+)$/);
    if (porQueMatch) project.context_porque = porQueMatch[1].trim();
    const paraQueMatch = line.match(/-\s+\*\*Para qué:\*\*\s+(.+)$/);
    if (paraQueMatch) project.context_para = paraQueMatch[1].trim();
    const dondeMatch = line.match(/-\s+\*\*Dónde:\*\*\s+(.+)$/);
    if (dondeMatch) project.context_donde = dondeMatch[1].trim();

    // Goals
    const goalMatch = line.match(/^-\s+\[( |x)\]\s+\*\*(.+)\*\*/i);
    if (goalMatch) {
      currentGoal = {
        s: goalMatch[2].trim(),
        status: goalMatch[1].toLowerCase() === 'x' ? 'completed' : 'pending'
      };
      goals.push(currentGoal);
    }

    // Goal Details
    if (currentGoal) {
      const mMatch = line.match(/-\s+\*\*M:\*\*\s+(.+)$/);
      if (mMatch) currentGoal.m = mMatch[1].trim();
      const aMatch = line.match(/-\s+\*\*A:\*\*\s+(.+)$/);
      if (aMatch) currentGoal.a = aMatch[1].trim();
      const rMatch = line.match(/-\s+\*\*R:\*\*\s+(.+)$/);
      if (rMatch) currentGoal.r = rMatch[1].trim();
      const tMatch = line.match(/-\s+\*\*T:\*\*\s+(.+)$/);
      if (tMatch) currentGoal.t = tMatch[1].trim();
    }
  });

  return { project, goals };
};

/**
 * Copies a SMART goal for Todoist to clipboard.
 */
export const copyToTodoist = async (goal: SmartGoal) => {
  const text = formatTodoist(goal);
  try {
    await navigator.clipboard.writeText(text);
    return true;
  } catch (err) {
    console.error('Failed to copy to clipboard:', err);
    return false;
  }
};

/**
 * Copies project data for Obsidian to clipboard.
 */
export const copyToObsidian = async (
  project: Project,
  goals: SmartGoal[],
  sessions: FocusSession[]
) => {
  const markdown = formatObsidian(project, goals, sessions);
  try {
    await navigator.clipboard.writeText(markdown);
    return true;
  } catch (err) {
    console.error('Failed to copy to clipboard:', err);
    return false;
  }
};
