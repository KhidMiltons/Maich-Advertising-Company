import { createClient } from '@supabase/supabase-js';

// Supabase publishable keys are intentionally public browser credentials.
// Environment values can override these defaults for local/staging environments.
const supabaseUrl = import.meta.env.VITE_SUPABASE_URL || 'https://lwwacljgnpmksspuatyn.supabase.co';
const supabasePublishableKey = import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY || 'sb_publishable_rF05qq1TH4n4RmbzFOohjg_J82oaiCK';

export const supabase = createClient(supabaseUrl, supabasePublishableKey, {
  auth: {
    autoRefreshToken: true,
    persistSession: true,
    detectSessionInUrl: true,
  },
});
