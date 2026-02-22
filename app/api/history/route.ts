import { NextRequest, NextResponse } from 'next/server';
import { saveCodeHistory, getCodeHistory } from '@/lib/supabase';

// GET /api/history?project_id=xxx - Get code history for a project
export async function GET(request: NextRequest) {
  try {
    const searchParams = request.nextUrl.searchParams;
    const projectId = searchParams.get('project_id');

    if (!projectId) {
      return NextResponse.json({ error: 'Project ID required' }, { status: 400 });
    }

    const history = await getCodeHistory(projectId);
    return NextResponse.json(history);
  } catch (error: any) {
    console.error('Error fetching code history:', error);
    return NextResponse.json(
      { error: error.message || 'Failed to fetch code history' },
      { status: 500 }
    );
  }
}

// POST /api/history - Save code history
export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { project_id, code, version } = body;

    if (!project_id || !code) {
      return NextResponse.json(
        { error: 'Project ID and code are required' },
        { status: 400 }
      );
    }

    const historyEntry = await saveCodeHistory(
      project_id,
      code,
      version || Date.now()
    );

    if (!historyEntry) {
      return NextResponse.json({ error: 'Failed to save history' }, { status: 500 });
    }

    return NextResponse.json(historyEntry, { status: 201 });
  } catch (error: any) {
    console.error('Error saving code history:', error);
    return NextResponse.json(
      { error: error.message || 'Failed to save code history' },
      { status: 500 }
    );
  }
}
