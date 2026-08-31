// Checks a submitted code against the verification_codes pool. On success,
// marks the Supabase Auth user as email-confirmed (harmless no-op if
// "Confirm email" is already off, but keeps things consistent either way).
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";
import { corsHeaders, jsonResponse } from "../_shared/cors.ts";

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: corsHeaders });

  try {
    const { email, userId, code } = await req.json();
    if (!email || !userId || !code) return jsonResponse({ error: "email, userId and code are required" }, 400);

    const supabaseAdmin = createClient(
      Deno.env.get("SUPABASE_URL")!,
      Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!
    );

    const { data: userData, error: userErr } = await supabaseAdmin.auth.admin.getUserById(userId);
    if (userErr || !userData?.user) return jsonResponse({ error: "User not found" }, 404);
    if (userData.user.email?.toLowerCase() !== String(email).toLowerCase()) {
      return jsonResponse({ error: "Email does not match this account" }, 400);
    }

    const { data: valid, error: verifyErr } = await supabaseAdmin.rpc("verify_verification_code", {
      p_email: email,
      p_code: code,
    });
    if (verifyErr) return jsonResponse({ error: verifyErr.message }, 500);
    if (!valid) return jsonResponse({ error: "That code is invalid or has expired." }, 400);

    const { error: updateErr } = await supabaseAdmin.auth.admin.updateUserById(userId, { email_confirm: true });
    if (updateErr) return jsonResponse({ error: updateErr.message }, 500);

    return jsonResponse({ ok: true });
  } catch (e) {
    return jsonResponse({ error: e instanceof Error ? e.message : "Unexpected error" }, 500);
  }
});
