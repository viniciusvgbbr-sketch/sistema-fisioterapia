import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
};

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response("ok", { headers: corsHeaders });
  }

  const json = (body: unknown, status = 200) =>
    new Response(JSON.stringify(body), {
      status,
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });

  if (req.method !== "POST") return json({ error: "Método não permitido." }, 405);

  try {
    const { username, password, checkOnly } = await req.json();
    const normalized = String(username || "").trim().toLowerCase();

    if (!/^[a-z0-9._]{3,24}$/.test(normalized) || (!checkOnly && (typeof password !== "string" || !password))) {
      return json({ error: "Usuário ou senha inválidos." }, 400);
    }

    const supabaseUrl = Deno.env.get("SUPABASE_URL");
    const serviceRoleKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY");
    const anonKey = Deno.env.get("SUPABASE_ANON_KEY");
    if (!supabaseUrl || !serviceRoleKey || !anonKey) {
      return json({ error: "Configuração de autenticação incompleta." }, 500);
    }

    const admin = createClient(supabaseUrl, serviceRoleKey, {
      auth: { autoRefreshToken: false, persistSession: false },
    });

    let page = 1;
    let email: string | null = null;
    while (page <= 100) {
      const { data, error } = await admin.auth.admin.listUsers({ page, perPage: 1000 });
      if (error) throw error;
      const match = data.users.find((u) =>
        String(u.user_metadata?.username || "").toLowerCase() === normalized
      );
      if (match) {
        email = match.email || null;
        break;
      }
      if (data.users.length < 1000) break;
      page++;
    }

    if (checkOnly) return json({ available: !email });
    if (!email) return json({ error: "Usuário ou senha inválidos." }, 401);

    const client = createClient(supabaseUrl, anonKey, {
      auth: { autoRefreshToken: false, persistSession: false },
    });
    const { data: signedIn, error: signInError } = await client.auth.signInWithPassword({
      email,
      password,
    });

    if (signInError || !signedIn.session) {
      return json({ error: "Usuário ou senha inválidos." }, 401);
    }

    return json({
      access_token: signedIn.session.access_token,
      refresh_token: signedIn.session.refresh_token,
    });
  } catch (_error) {
    return json({ error: "Não foi possível realizar o login agora." }, 500);
  }
});
