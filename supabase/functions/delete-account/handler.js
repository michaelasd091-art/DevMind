// Called by the Edge Function only. Never trust an owner ID from the body.
// CORS restrito: só a(s) origem(ns) do app (lista em DEVMIND_ALLOWED_ORIGINS,
// separada por vírgula; vazio = sem cabeçalho CORS, mesma origem apenas).
export async function deleteAccount(req, verifier, admin, allowedOrigins) {
  const origin = req.headers.get("origin");
  const allow = allowedOrigins
    ? allowedOrigins
        .split(",")
        .map((s) => s.trim())
        .filter(Boolean)
    : [];
  const cors = origin && allow.includes(origin) ? origin : null;
  const headers = {
    ...(cors ? { "Access-Control-Allow-Origin": cors, Vary: "Origin" } : {}),
    "Access-Control-Allow-Headers":
      "authorization, apikey, content-type, x-client-info",
    "Access-Control-Allow-Methods": "POST, OPTIONS",
  };
  const response = (status) =>
    Response.json({ deleted: status === 200 }, { status, headers });
  if (req.method === "OPTIONS") return new Response("", { headers });
  if (req.method !== "POST") return response(405);
  // Defesa contra CSRF em navegador: se o Origin vier, precisa estar na lista.
  if (origin && !cors) return response(403);
  try {
    const { confirm, password } = await req.json();
    const token = req.headers
      .get("authorization")
      ?.match(/^Bearer (.+)$/i)?.[1];
    if (!token || confirm !== true || !password || typeof password !== "string")
      return response(403);
    const {
      data: { user },
    } = await verifier.auth.getUser(token);
    if (!user?.email_confirmed_at) return response(403);
    const { data, error } = await verifier.auth.signInWithPassword({
      email: user.email,
      password,
    });
    if (error || !data.session || data.user?.id !== user.id)
      return response(403);
    // Revoga todas as sessões do usuário no serviço de Auth (admin API com o
    // JWT do próprio usuário, que acabou de ser autenticado com a senha).
    await admin.auth.admin.signOut(token, "global");
    const result = await admin.auth.admin.deleteUser(user.id);
    return response(result.error ? 409 : 200);
  } catch {
    return response(403);
  }
}
