import { inject } from "vitest";

import { appEnvFor } from "../supabaseStatus";

// Point the app's Supabase helpers (utils/supabase/*) at the local stack.
Object.assign(process.env, appEnvFor(inject("supabaseEnv")));
