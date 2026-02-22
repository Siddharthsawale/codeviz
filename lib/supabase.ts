// Supabase Client Setup
// This provides database connectivity for the application

import { createClient, SupabaseClient } from '@supabase/supabase-js';

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL || '';
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || '';

// Create Supabase client only if credentials are available
let supabase: SupabaseClient | null = null;

if (supabaseUrl && supabaseAnonKey && supabaseUrl !== 'your_supabase_project_url') {
  try {
    supabase = createClient(supabaseUrl, supabaseAnonKey, {
      auth: {
        persistSession: false,
      },
    });
  } catch (error) {
    console.warn('Failed to initialize Supabase client:', error);
  }
} else {
  console.warn('Supabase credentials not found. Using localStorage fallback.');
}

// Database Types
export interface Project {
  id: string;
  name: string;
  description?: string;
  code: string;
  language: string;
  user_id?: string;
  created_at: string;
  updated_at: string;
  is_public: boolean;
  settings?: Record<string, any>;
}

export interface CodeHistory {
  id: string;
  project_id: string;
  code: string;
  version: number;
  created_at: string;
  user_id?: string;
}

export interface User {
  id: string;
  email?: string;
  name?: string;
  avatar_url?: string;
  created_at: string;
}

// Database Functions
export async function saveProject(project: Partial<Project>): Promise<Project | null> {
  try {
    if (!supabase) {
      // Mock mode - save to localStorage
      const projects = JSON.parse(localStorage.getItem('codeviz_projects') || '[]');
      const newProject = {
        id: project.id || `project_${Date.now()}`,
        name: project.name || 'Untitled Project',
        code: project.code || '',
        language: project.language || 'javascript',
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString(),
        is_public: project.is_public || false,
        ...project,
      };
      projects.push(newProject);
      localStorage.setItem('codeviz_projects', JSON.stringify(projects));
      return newProject as Project;
    }

    const { data, error } = await supabase
      .from('projects')
      .upsert({
        ...project,
        updated_at: new Date().toISOString(),
      })
      .select()
      .single();

    if (error) throw error;
    return data;
  } catch (error) {
    console.error('Error saving project:', error);
    return null;
  }
}

export async function getProject(projectId: string): Promise<Project | null> {
  try {
    if (!supabase) {
      // Mock mode - get from localStorage
      const projects = JSON.parse(localStorage.getItem('codeviz_projects') || '[]');
      return projects.find((p: Project) => p.id === projectId) || null;
    }

    const { data, error } = await supabase
      .from('projects')
      .select('*')
      .eq('id', projectId)
      .single();

    if (error) throw error;
    return data;
  } catch (error) {
    console.error('Error getting project:', error);
    return null;
  }
}

export async function listProjects(userId?: string): Promise<Project[]> {
  try {
    if (!supabase) {
      // Mock mode - get from localStorage
      const projects = JSON.parse(localStorage.getItem('codeviz_projects') || '[]');
      return userId ? projects.filter((p: Project) => p.user_id === userId) : projects;
    }

    let query = supabase.from('projects').select('*');
    
    if (userId) {
      query = query.eq('user_id', userId);
    } else {
      query = query.eq('is_public', true);
    }

    const { data, error } = await query.order('updated_at', { ascending: false });

    if (error) throw error;
    return data || [];
  } catch (error) {
    console.error('Error listing projects:', error);
    return [];
  }
}

export async function deleteProject(projectId: string): Promise<boolean> {
  try {
    if (!supabase) {
      // Mock mode - delete from localStorage
      const projects = JSON.parse(localStorage.getItem('codeviz_projects') || '[]');
      const filtered = projects.filter((p: Project) => p.id !== projectId);
      localStorage.setItem('codeviz_projects', JSON.stringify(filtered));
      return true;
    }

    const { error } = await supabase
      .from('projects')
      .delete()
      .eq('id', projectId);

    if (error) throw error;
    return true;
  } catch (error) {
    console.error('Error deleting project:', error);
    return false;
  }
}

export async function saveCodeHistory(
  projectId: string,
  code: string,
  version: number
): Promise<CodeHistory | null> {
  try {
    if (!supabase) {
      // Mock mode - save to localStorage
      const history = JSON.parse(localStorage.getItem(`codeviz_history_${projectId}`) || '[]');
      const newEntry = {
        id: `history_${Date.now()}`,
        project_id: projectId,
        code,
        version,
        created_at: new Date().toISOString(),
      };
      history.push(newEntry);
      // Keep only last 50 versions
      const trimmed = history.slice(-50);
      localStorage.setItem(`codeviz_history_${projectId}`, JSON.stringify(trimmed));
      return newEntry as CodeHistory;
    }

    const { data, error } = await supabase
      .from('code_history')
      .insert({
        project_id: projectId,
        code,
        version,
      })
      .select()
      .single();

    if (error) throw error;
    return data;
  } catch (error) {
    console.error('Error saving code history:', error);
    return null;
  }
}

export async function getCodeHistory(projectId: string): Promise<CodeHistory[]> {
  try {
    if (!supabase) {
      // Mock mode - get from localStorage
      return JSON.parse(localStorage.getItem(`codeviz_history_${projectId}`) || '[]');
    }

    const { data, error } = await supabase
      .from('code_history')
      .select('*')
      .eq('project_id', projectId)
      .order('version', { ascending: false })
      .limit(50);

    if (error) throw error;
    return data || [];
  } catch (error) {
    console.error('Error getting code history:', error);
    return [];
  }
}
