-- CodeViz Database Schema
-- PostgreSQL schema for Supabase

-- Enable UUID extension
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- Projects table
CREATE TABLE IF NOT EXISTS projects (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    name VARCHAR(255) NOT NULL,
    description TEXT,
    code TEXT NOT NULL DEFAULT '',
    language VARCHAR(50) NOT NULL DEFAULT 'javascript',
    user_id UUID,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    is_public BOOLEAN DEFAULT false,
    settings JSONB DEFAULT '{}'::jsonb
);

-- Code history table (for version control)
CREATE TABLE IF NOT EXISTS code_history (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    project_id UUID NOT NULL REFERENCES projects(id) ON DELETE CASCADE,
    code TEXT NOT NULL,
    version INTEGER NOT NULL,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    user_id UUID
);

-- Users table (if you want to add authentication later)
CREATE TABLE IF NOT EXISTS users (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    email VARCHAR(255) UNIQUE,
    name VARCHAR(255),
    avatar_url TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Collaborations table (for tracking who's working on what)
CREATE TABLE IF NOT EXISTS collaborations (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    project_id UUID NOT NULL REFERENCES projects(id) ON DELETE CASCADE,
    user_id UUID,
    user_name VARCHAR(255),
    user_color VARCHAR(7), -- Hex color
    cursor_line INTEGER,
    cursor_column INTEGER,
    last_seen TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    UNIQUE(project_id, user_id)
);

-- Indexes for performance
CREATE INDEX IF NOT EXISTS idx_projects_user_id ON projects(user_id);
CREATE INDEX IF NOT EXISTS idx_projects_updated_at ON projects(updated_at DESC);
CREATE INDEX IF NOT EXISTS idx_code_history_project_id ON code_history(project_id);
CREATE INDEX IF NOT EXISTS idx_code_history_version ON code_history(version DESC);
CREATE INDEX IF NOT EXISTS idx_collaborations_project_id ON collaborations(project_id);

-- Function to update updated_at timestamp
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = NOW();
    RETURN NEW;
END;
$$ language 'plpgsql';

-- Trigger to auto-update updated_at
CREATE TRIGGER update_projects_updated_at BEFORE UPDATE ON projects
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

-- Row Level Security (RLS) Policies
ALTER TABLE projects ENABLE ROW LEVEL SECURITY;
ALTER TABLE code_history ENABLE ROW LEVEL SECURITY;
ALTER TABLE collaborations ENABLE ROW LEVEL SECURITY;

-- Policy: Anyone can read public projects
CREATE POLICY "Public projects are viewable by everyone"
    ON projects FOR SELECT
    USING (is_public = true);

-- Policy: Users can manage their own projects
CREATE POLICY "Users can manage their own projects"
    ON projects FOR ALL
    USING (auth.uid() = user_id);

-- Policy: Anyone can insert projects (for demo purposes)
CREATE POLICY "Anyone can create projects"
    ON projects FOR INSERT
    WITH CHECK (true);

-- Policy: Code history is accessible to project viewers
CREATE POLICY "Code history is viewable by project viewers"
    ON code_history FOR SELECT
    USING (
        EXISTS (
            SELECT 1 FROM projects
            WHERE projects.id = code_history.project_id
            AND (projects.is_public = true OR projects.user_id = auth.uid())
        )
    );

-- Policy: Anyone can insert code history
CREATE POLICY "Anyone can create code history"
    ON code_history FOR INSERT
    WITH CHECK (true);

-- Policy: Collaborations are viewable by project viewers
CREATE POLICY "Collaborations are viewable by project viewers"
    ON collaborations FOR SELECT
    USING (
        EXISTS (
            SELECT 1 FROM projects
            WHERE projects.id = collaborations.project_id
            AND (projects.is_public = true OR projects.user_id = auth.uid())
        )
    );

-- Policy: Anyone can update collaborations
CREATE POLICY "Anyone can update collaborations"
    ON collaborations FOR ALL
    USING (true)
    WITH CHECK (true);

-- Sample data (optional - for testing)
-- INSERT INTO projects (name, code, language, is_public) VALUES
-- ('Sample Project', 'console.log("Hello, World!");', 'javascript', true);
