import { NextRequest, NextResponse } from 'next/server';
import { saveProject, getProject, listProjects, deleteProject } from '@/lib/supabase';

// GET /api/projects - List all projects
export async function GET(request: NextRequest) {
  try {
    const searchParams = request.nextUrl.searchParams;
    const userId = searchParams.get('user_id');
    const projectId = searchParams.get('id');

    if (projectId) {
      // Get single project
      const project = await getProject(projectId);
      if (!project) {
        return NextResponse.json({ error: 'Project not found' }, { status: 404 });
      }
      return NextResponse.json(project);
    }

    // List projects
    const projects = await listProjects(userId || undefined);
    return NextResponse.json(projects);
  } catch (error: any) {
    console.error('Error fetching projects:', error);
    return NextResponse.json(
      { error: error.message || 'Failed to fetch projects' },
      { status: 500 }
    );
  }
}

// POST /api/projects - Create or update a project
export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { id, name, code, language, description, is_public, settings } = body;

    const project = await saveProject({
      id,
      name: name || 'Untitled Project',
      code: code || '',
      language: language || 'javascript',
      description,
      is_public: is_public ?? false,
      settings,
    });

    if (!project) {
      return NextResponse.json({ error: 'Failed to save project' }, { status: 500 });
    }

    return NextResponse.json(project, { status: 201 });
  } catch (error: any) {
    console.error('Error saving project:', error);
    return NextResponse.json(
      { error: error.message || 'Failed to save project' },
      { status: 500 }
    );
  }
}

// DELETE /api/projects?id=projectId - Delete a project
export async function DELETE(request: NextRequest) {
  try {
    const searchParams = request.nextUrl.searchParams;
    const projectId = searchParams.get('id');

    if (!projectId) {
      return NextResponse.json({ error: 'Project ID required' }, { status: 400 });
    }

    const success = await deleteProject(projectId);
    if (!success) {
      return NextResponse.json({ error: 'Failed to delete project' }, { status: 500 });
    }

    return NextResponse.json({ success: true });
  } catch (error: any) {
    console.error('Error deleting project:', error);
    return NextResponse.json(
      { error: error.message || 'Failed to delete project' },
      { status: 500 }
    );
  }
}
