import { NextResponse } from 'next/server';
import { supabase } from '@/lib/supabase';

export const runtime = 'nodejs';

const VALID_STATUSES = ['lead', 'applied', 'interviewing', 'offered', 'rejected'];

export async function POST(request: Request) {
  try {
    const authHeader = request.headers.get('Authorization');
    if (!authHeader) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const token = authHeader.replace(/^Bearer\s+/i, '').trim();
    if (!token) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    // The acting user ALWAYS comes from the verified session — never from the body.
    const { data: { user }, error: authError } = await supabase.auth.getUser(token);
    if (authError || !user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    let body: unknown;
    try {
      body = await request.json();
    } catch {
      return NextResponse.json({ error: 'Request body must be valid JSON.' }, { status: 400 });
    }

    if (!body || typeof body !== 'object' || Array.isArray(body)) {
      return NextResponse.json({ error: 'Request body must be a JSON object.' }, { status: 400 });
    }

    const payload = body as Record<string, unknown>;
    const jobId = payload.jobId;
    const status = payload.status;
    const notes = payload.notes;

    if (typeof jobId !== 'string' || jobId.length === 0) {
      return NextResponse.json({ error: 'jobId is required and must be a string.' }, { status: 400 });
    }

    if (typeof status !== 'string' || !VALID_STATUSES.includes(status)) {
      return NextResponse.json(
        { error: 'status must be one of: ' + VALID_STATUSES.join(', ') },
        { status: 400 }
      );
    }

    const patch: Record<string, unknown> = {
      status,
      updated_at: new Date().toISOString(),
    };
    if (typeof notes === 'string') {
      patch.notes = notes;
    }

    // BOLA protection: the WHERE clause is scoped to the session user AND the row id.
    // RLS (auth.uid() = user_id) is a second layer in case the client key is compromised.
    const { data: updated, error: updateError } = await supabase
      .from('job_applications')
      .update(patch)
      .eq('id', jobId)
      .eq('user_id', user.id)
      .select('id, user_id, company_name, job_title, status, salary_range, notes, apply_url, created_at, updated_at')
      .maybeSingle();

    if (updateError) {
      return NextResponse.json({ error: updateError.message }, { status: 400 });
    }

    if (!updated) {
      return NextResponse.json(
        { error: 'Job application not found or does not belong to you.' },
        { status: 404 }
      );
    }

    return NextResponse.json({ success: true, job: updated }, { status: 200 });
  } catch (error) {
    return NextResponse.json(
      { error: 'Failed to update pipeline status: ' + (error instanceof Error ? error.message : 'Unknown error') },
      { status: 500 }
    );
  }
}
