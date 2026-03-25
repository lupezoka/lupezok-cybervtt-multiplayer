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

async function migrate() {
  const dbPath = path.join(process.cwd(), 'database.json');
  
  if (!fs.existsSync(dbPath)) {
    console.error('database.json not found');
    return;
  }

  console.log('Reading local database.json...');
  const localData = JSON.parse(fs.readFileSync(dbPath, 'utf8'));

  console.log('Uploading to Supabase...');
  const { error } = await supabase
    .from('sessions')
    .upsert({ 
      id: 'default-session', 
      data: localData,
      updated_at: new Date().toISOString()
    });

  if (error) {
    console.error('Error migrating data:', error);
  } else {
    console.log('Migration successful! Your local data is now in the cloud.');
  }
}

migrate();
