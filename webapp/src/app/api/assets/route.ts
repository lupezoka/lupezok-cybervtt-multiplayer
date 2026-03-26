import { NextResponse } from 'next/server';
import { supabase } from '@/lib/supabase';

export async function GET() {
  try {
    const { data, error } = await supabase.storage
      .from('vtt-assets')
      .list();

    if (error) throw error;

    const index: Record<string, string> = {};
    for (const file of data || []) {
      const id = file.name.split('.')[0];
      const { data: { publicUrl } } = supabase.storage
        .from('vtt-assets')
        .getPublicUrl(file.name);
      index[id] = publicUrl;
    }

    return NextResponse.json(index);
  } catch (e) {
    console.error('Asset list error:', e);
    return NextResponse.json({ error: 'Failed to list assets' }, { status: 500 });
  }
}

export async function POST(req: Request) {
  try {
    const incomingData = await req.json(); // Map of id -> base64 OR metadata
    const index: Record<string, string> = {};

    for (const [id, value] of Object.entries(incomingData)) {
      if (typeof value === 'string' && value.startsWith('data:')) {
        // Extract base64 and save to Supabase Storage
        const matches = value.match(/^data:([A-Za-z-+\/]+);base64,(.+)$/);
        if (matches && matches.length === 3) {
          const type = matches[1];
          const buffer = Buffer.from(matches[2], 'base64');
          const ext = type.split('/')[1].split(';')[0] || 'png';
          const filename = `${id}.${ext}`;

          const { data, error } = await supabase.storage
            .from('vtt-assets')
            .upload(filename, buffer, {
              contentType: type,
              upsert: true
            });

          if (error) {
            console.error(`Error uploading ${id}:`, error);
            continue;
          }

          // Pegar a URL pública
          const { data: { publicUrl } } = supabase.storage
            .from('vtt-assets')
            .getPublicUrl(filename);

          index[id] = publicUrl;
          continue;
        }
      }
      
      // Store metadata or direct URLs
      index[id] = value as string;
    }

    return NextResponse.json({ success: true, assets: index });
  } catch (e) {
    console.error('Asset save error:', e);
    return NextResponse.json({ error: 'Failed to save assets to Supabase' }, { status: 500 });
  }
}
