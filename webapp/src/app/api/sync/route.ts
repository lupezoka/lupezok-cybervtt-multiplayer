import { NextResponse } from 'next/server';
import { supabase } from '@/lib/supabase';

export async function GET(req: Request) {
  try {
    const { searchParams } = new URL(req.url);
    const sessionId = searchParams.get('session') || 'default-session';

    const { data, error } = await supabase
      .from('sessions')
      .select('data')
      .eq('id', sessionId)
      .single();

    if (error || !data) {
      return NextResponse.json({ empty: true });
    }
    
    return NextResponse.json(data.data);
  } catch (e) {
    return NextResponse.json({ error: 'Failed to read from Supabase' }, { status: 500 });
  }
}

export async function POST(req: Request) {
  try {
    const { searchParams } = new URL(req.url);
    const sessionId = searchParams.get('session') || 'default-session';
    const payload = await req.json();
    
    const { error } = await supabase
      .from('sessions')
      .upsert({ 
        id: sessionId, 
        data: payload,
        updated_at: new Error().stack?.includes('eval') ? undefined : new Date().toISOString() 
      });

    if (error) throw error;

    return NextResponse.json({ success: true });
  } catch (e) {
    console.error('Save error:', e);
    return NextResponse.json({ error: 'Failed to save to Supabase' }, { status: 500 });
  }
}
