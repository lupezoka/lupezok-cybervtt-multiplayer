import fs from 'fs';
import path from 'path';
import { createClient } from '@supabase/supabase-js';
import dotenv from 'dotenv';

// Load .env.local
dotenv.config({ path: '.env.local' });

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL || '';
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || '';

if (!supabaseUrl || !supabaseAnonKey) {
  console.error('Missing Supabase credentials in .env.local');
  process.exit(1);
}

const supabase = createClient(supabaseUrl, supabaseAnonKey);
const supabaseAdmin = createClient(supabaseUrl, process.env.SUPABASE_SERVICE_ROLE_KEY || supabaseAnonKey);

import { extractAssets, syncAssetsWithServer } from './assets';

async function migrate() {
  const args = process.argv.slice(2);
  const sessionId = args[0] || 'default-session';
  
  const dbPath = path.join(process.cwd(), 'database.json');
  const vttDumpPath = path.join(process.cwd(), 'vttState_dump.txt');
  
  if (!fs.existsSync(dbPath)) {
    console.error('database.json not found');
    return;
  }

  console.log(`Migrating to session: ${sessionId}`);
  console.log('Reading local database.json...');
  const localData = JSON.parse(fs.readFileSync(dbPath, 'utf-8'));

  let vttState = null;
  if (fs.existsSync(vttDumpPath)) {
    console.log('Reading vttState_dump.txt (forcing UTF-16LE)...');
    const buffer = fs.readFileSync(vttDumpPath);
    // Explicitly convert to utf-16le as BOM might be missing but encoding is certain
    let dumpContent = buffer.toString('utf16le');
    
    // Check if it looks like UTF-16LE (often has null bytes in ASCII)
    if (dumpContent.includes('\u0000') || dumpContent.length < 10) {
       console.log('UTF-16LE seems wrong, trying UTF-8...');
       dumpContent = buffer.toString('utf-8');
    }
    
    try {
      let content = dumpContent;
      // Remove any leading BOM
      if (content.charCodeAt(0) === 0xFEFF) {
        content = content.substring(1);
      }
      
      const firstBrace = content.indexOf('{');
      const lastBrace = content.lastIndexOf('}');
      
      if (firstBrace !== -1 && lastBrace !== -1 && lastBrace > firstBrace) {
        console.log(`Found JSON structure between index ${firstBrace} and ${lastBrace}`);
        vttState = JSON.parse(content.substring(firstBrace, lastBrace + 1));
      } else {
        console.log('No balanced braces found. Attempting to wrap property-list style...');
        let trimmed = content.trim();
        console.log('Trimmed hex (first 20):', [...trimmed.substring(0, 20)].map(c => c.charCodeAt(0).toString(16)).join(' '));
        if (!trimmed.startsWith('{')) trimmed = '{' + trimmed;
        if (!trimmed.endsWith('}')) trimmed = trimmed + '}';
        vttState = JSON.parse(trimmed);
      }
      console.log('VTT state loaded successfully.');
    } catch (e: any) {
      console.error('Failed to parse vttState_dump.txt as JSON.');
      console.error('Error:', e.message);
      // Fallback: search for property names manually if needed, but JSON.parse is preferred
    }
  }

  const finalData = {
    ...localData,
    vttState: vttState || localData.vttState
  };

  console.log('Processings assets (stripping base64)...');
  const { stripped, map: assetsMap } = extractAssets(finalData);
  console.log(`Assets map keys count: ${Object.keys(assetsMap).length}`);

  if (Object.keys(assetsMap).length > 0) {
    console.log(`Checking/Creating bucket "vtt-assets"...`);
    const { error: bucketError } = await supabaseAdmin.storage.createBucket('vtt-assets', { public: true });
    if (bucketError && !bucketError.message.includes('already exists')) {
       console.error('Error creating bucket:', bucketError.message);
    }

    console.log(`Uploading ${Object.keys(assetsMap).length} assets to Supabase Storage...`);
    const originalFetch = global.fetch;
    global.fetch = (async (url: string, init?: any) => {
      if (url === '/api/assets') {
        const body = JSON.parse(init.body);
        for (const [id, value] of Object.entries(body)) {
          if (typeof value === 'string' && value.startsWith('data:')) {
            const matches = value.match(/^data:([A-Za-z-+\/]+);base64,(.+)$/);
            if (matches && matches.length === 3) {
              const type = matches[1];
              const buffer = Buffer.from(matches[2], 'base64');
              const ext = type.split('/')[1].split(';')[0] || 'png';
              const { error: uploadError } = await supabaseAdmin.storage.from('vtt-assets').upload(`${id}.${ext}`, buffer, { contentType: type, upsert: true });
              if (uploadError) console.error(`Error uploading ${id}:`, uploadError.message);
            }
          }
        }
        return { ok: true } as Response;
      }
      return originalFetch(url, init);
    }) as any;

    await syncAssetsWithServer(assetsMap);
    global.fetch = originalFetch;
  }

  console.log('Uploading session data to Supabase...');
  const { error } = await supabase
    .from('sessions')
    .upsert({ 
      id: sessionId, 
      data: stripped,
      updated_at: new Date().toISOString()
    });

  if (error) {
    console.error('Error migrating data:', error);
  } else {
    console.log(`Migration successful! Session "${sessionId}" is now in the cloud.`);
  }
}

migrate();
