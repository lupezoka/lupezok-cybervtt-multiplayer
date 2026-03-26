const { createClient } = require('@supabase/supabase-js');
const dotenv = require('dotenv');
dotenv.config({ path: '.env.local' });

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
const supabase = createClient(supabaseUrl, supabaseAnonKey);

async function checkStorage() {
  const { data: buckets, error: bError } = await supabase.storage.listBuckets();
  if (bError) {
    console.error('Error listing buckets:', bError);
    return;
  }
  console.log('Buckets:', buckets.map(b => b.name));

  for (const bucket of buckets) {
    const { data: files, error: fError } = await supabase.storage.from(bucket.name).list();
    if (fError) {
      console.error(`Error listing files in ${bucket.name}:`, fError);
      continue;
    }
    console.log(`Files in ${bucket.name}:`, files.length);
    if (files.length > 0) {
      console.log('Sample file:', files[0].name);
    }
  }
}

checkStorage();
