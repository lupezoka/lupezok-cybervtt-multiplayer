const { createClient } = require('@supabase/supabase-js');
const dotenv = require('dotenv');
dotenv.config({ path: '.env.local' });

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
const supabase = createClient(supabaseUrl, supabaseAnonKey);

async function verify() {
  const { data, error } = await supabase
    .from('sessions')
    .select('data')
    .eq('id', 'vtt-debug-session')
    .single();

  if (error) {
    console.error('Error fetching session:', error);
    return;
  }

  console.log('Session data found.');
  console.log('Has vttState:', !!data.data.vttState);
  if (data.data.vttState) {
    console.log('vttState tokens count:', data.data.vttState.tokens?.length);
    console.log('vttState maps count:', data.data.vttState.maps?.length);
  } else {
     console.log('Full data keys:', Object.keys(data.data));
  }
}

verify();
