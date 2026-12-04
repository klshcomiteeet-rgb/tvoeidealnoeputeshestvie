
const SUPABASE_URL = "https://qpyrkakajblgxjailuyi.supabase.co";

const SUPABASE_KEY = "sb_publishable_u69hX-8tOHHj6-2Zi3256A_fmb569y8";

const { createClient } = window.supabase;

window.supabaseClient = createClient(
  SUPABASE_URL,
  SUPABASE_KEY
);
