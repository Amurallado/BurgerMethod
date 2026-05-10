-- Enable uuid-ossp extension
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- Create projects table
CREATE TABLE IF NOT EXISTS projects (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
    title TEXT NOT NULL,
    context_que TEXT,
    context_porque TEXT,
    context_para TEXT,
    context_donde TEXT,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Create smart_goals table
CREATE TABLE IF NOT EXISTS smart_goals (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    project_id UUID NOT NULL REFERENCES projects(id) ON DELETE CASCADE,
    s TEXT,
    m TEXT,
    a TEXT,
    r TEXT,
    t TEXT,
    status TEXT NOT NULL DEFAULT 'pending',
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Create focus_sessions table
CREATE TABLE IF NOT EXISTS focus_sessions (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    goal_id UUID NOT NULL REFERENCES smart_goals(id) ON DELETE CASCADE,
    duration INTEGER NOT NULL, -- duration in minutes
    completed_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Enable Row Level Security
ALTER TABLE projects ENABLE ROW LEVEL SECURITY;
ALTER TABLE smart_goals ENABLE ROW LEVEL SECURITY;
ALTER TABLE focus_sessions ENABLE ROW LEVEL SECURITY;

-- RLS Policies for projects
CREATE POLICY "Users can manage their own projects" 
ON projects 
FOR ALL 
TO authenticated 
USING (auth.uid() = user_id) 
WITH CHECK (auth.uid() = user_id);

-- RLS Policies for smart_goals
CREATE POLICY "Users can manage goals of their projects" 
ON smart_goals 
FOR ALL 
TO authenticated 
USING (
    EXISTS (
        SELECT 1 FROM projects 
        WHERE projects.id = smart_goals.project_id 
        AND projects.user_id = auth.uid()
    )
) 
WITH CHECK (
    EXISTS (
        SELECT 1 FROM projects 
        WHERE projects.id = smart_goals.project_id 
        AND projects.user_id = auth.uid()
    )
);

-- RLS Policies for focus_sessions
CREATE POLICY "Users can manage sessions of their goals" 
ON focus_sessions 
FOR ALL 
TO authenticated 
USING (
    EXISTS (
        SELECT 1 FROM smart_goals 
        JOIN projects ON smart_goals.project_id = projects.id 
        WHERE smart_goals.id = focus_sessions.goal_id 
        AND projects.user_id = auth.uid()
    )
) 
WITH CHECK (
    EXISTS (
        SELECT 1 FROM smart_goals 
        JOIN projects ON smart_goals.project_id = projects.id 
        WHERE smart_goals.id = focus_sessions.goal_id 
        AND projects.user_id = auth.uid()
    )
);
