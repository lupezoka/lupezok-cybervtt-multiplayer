const { createClient } = require('@supabase/supabase-js');
const dotenv = require('dotenv');
dotenv.config({ path: '.env.local' });

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

if (!serviceKey) {
  console.error('SUPABASE_SERVICE_ROLE_KEY missing');
  process.exit(1);
}

const supabase = createClient(supabaseUrl, serviceKey);

async function create() {
  console.log('Attempting to create bucket "vtt-assets"...');
  const { data, error } = await supabase.storage.createBucket('vtt-assets', { public: true });
  if (error) {
    console.error('Error:', error.message);
    if (error.message.includes('already exists')) {
       console.log('Bucket already exists.');
    }
  } else {
    console.log('Bucket created:', data);
  }

  const { data: buckets } = await supabase.storage.listBuckets();
  console.log('Current buckets:', buckets?.map(b => b.name));
}

create();
