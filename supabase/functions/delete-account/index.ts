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
// Origens do app autorizadas a chamar a função (ex.: https://app.exemplo.com).
// Sem a variável, nenhuma origem cruzada recebe CORS — apenas o próprio app
// embarcado no APK (requisição same-origin via WebView) funciona.
const allowedOrigins = Deno.env.get("DEVMIND_ALLOWED_ORIGINS") ?? "";
Deno.serve((req) =>
  deleteAccount(
    req,
    createClient(url, Deno.env.get("SUPABASE_ANON_KEY")!, opts),
    createClient(url, Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!, opts),
    allowedOrigins,
  ),
);
