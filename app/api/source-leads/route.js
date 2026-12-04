import { NextResponse } from 'next/server';
import { supabase } from '@/lib/supabase';
import { findMatchingJobs } from '@/lib/jobSources';

export async function POST(request) {
  try {
    const authHeader = request.headers.get('Authorization');
    if (!authHeader) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const token = authHeader.replace(/^Bearer\s+/i, '').trim();
    if (!token) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { data: { user }, error: authError } = await supabase.auth.getUser(token);
    if (authError || !user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { country, location } = await request.json().catch(() => ({}));

    const { data: profile, error: profileError } = await supabase
      .from('profiles')
      .select('tech_stack')
      .eq('id', user.id)
      .maybeSingle();

      if (profileError || !profile) {
      return NextResponse.json({ error: 'Profile lookup failed' }, { status: 404 });
    }

    const jobs = await findMatchingJobs(profile.tech_stack || '', {
      country: country || 'ng',
      location: location || null,
      minScore: 10,
    });

    const leads = jobs.map((job) => ({
      source: job.source || 'Unknown',
      company: job.company || 'Unknown',
      title: job.title || 'Untitled Role',
      location: job.location || '',
      url: job.url || null,
      salary: job.salary || null,
      description: job.description || '',
      matchScore: typeof job.matchScore === 'number' ? job.matchScore : 0,
    }));

    return NextResponse.json({ success: true, leads, count: leads.length }, { status: 200 });
  } catch (error) {
    return NextResponse.json({ error: 'Lead sourcing failed: ' + error.message }, { status: 500 });
  }
}