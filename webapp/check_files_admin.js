const { createClient } = require('@supabase/supabase-js');
const dotenv = require('dotenv');
dotenv.config({ path: '.env.local' });

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
const supabase = createClient(supabaseUrl, serviceKey);

async function check() {
  const { data: files, error } = await supabase.storage.from('vtt-assets').list();
  if (error) {
    console.error('Error:', error.message);
  } else {
    console.log('Files count:', files.length);
    if (files.length > 0) {
       console.log('First 5 files:', files.slice(0, 5).map(f => f.name));
    }
  }
}

check();
