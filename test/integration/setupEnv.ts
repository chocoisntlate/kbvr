import { inject } from "vitest";

// Point the app's Supabase helpers (utils/supabase/*) at the local stack.
const env = inject("supabaseEnv");
process.env.NEXT_PUBLIC_SUPABASE_URL = env.url;
process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_DEFAULT_KEY = env.publishableKey;
process.env.SUPABASE_SERVICE_ROLE_KEY = env.serviceRoleKey;
