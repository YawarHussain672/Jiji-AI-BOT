/**
 * Supabase Client Factory
 * Creates Supabase clients for different use cases
 */
const { createClient } = require('@supabase/supabase-js');

// Validate required environment variables
const supabaseUrl = process.env.SUPABASE_URL;
const supabaseAnonKey = process.env.SUPABASE_ANON_KEY;
const supabaseServiceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

if (!supabaseUrl || !supabaseAnonKey) {
  console.warn('Warning: SUPABASE_URL or SUPABASE_ANON_KEY not set. Using mock mode.');
}

/**
 * Create a Supabase client with the anon key (respects RLS)
 * Use this for operations that should be restricted by RLS policies
 */
const createAnonClient = () => {
  if (!supabaseUrl || !supabaseAnonKey) {
    return null;
  }
  return createClient(supabaseUrl, supabaseAnonKey);
};

/**
 * Create a Supabase client with the service role key (bypasses RLS)
 * Use this only for admin operations or when mock auth is enabled
 */
const createServiceClient = () => {
  if (!supabaseUrl || !supabaseServiceRoleKey) {
    return null;
  }
  return createClient(supabaseUrl, supabaseServiceRoleKey, {
    auth: {
      autoRefreshToken: false,
      persistSession: false
    }
  });
};

/**
 * Create a Supabase client with a user's JWT token
 * This client will respect RLS policies for the authenticated user
 */
const createUserClient = (accessToken) => {
  if (!supabaseUrl || !supabaseAnonKey) {
    return null;
  }
  return createClient(supabaseUrl, supabaseAnonKey, {
    global: {
      headers: {
        Authorization: `Bearer ${accessToken}`
      }
    }
  });
};

module.exports = {
  createAnonClient,
  createServiceClient,
  createUserClient,
  supabaseUrl,
  supabaseAnonKey
};
