// Called by the Edge Function only. Never trust an owner ID from the body.
export async function deleteAccount(req, verifier, admin) {
  const headers = {
    "Access-Control-Allow-Origin": "*",
    "Access-Control-Allow-Headers":
      "authorization, apikey, content-type, x-client-info",
    "Access-Control-Allow-Methods": "POST, OPTIONS",
  };
  const response = (status) =>
    Response.json({ deleted: status === 200 }, { status, headers });
  if (req.method === "OPTIONS") return new Response("", { headers });
  if (req.method !== "POST") return response(405);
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
    await verifier.auth.signOut({ scope: "global" });
    const result = await admin.auth.admin.deleteUser(user.id);
    return response(result.error ? 409 : 200);
  } catch {
    return response(403);
  }
}
