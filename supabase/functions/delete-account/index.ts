import { createClient } from "npm:@supabase/supabase-js@2";
import { deleteAccount } from "./handler.js";
const url = Deno.env.get("SUPABASE_URL")!;
const opts = {
  auth: {
    persistSession: false,
    autoRefreshToken: false,
    detectSessionInUrl: false,
  },
};
Deno.serve((req) =>
  deleteAccount(
    req,
    createClient(url, Deno.env.get("SUPABASE_ANON_KEY")!, opts),
    createClient(url, Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!, opts),
  ),
);
