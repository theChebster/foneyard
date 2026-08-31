// Assigns a code from the verification_codes pool to the given email and
// sends it via Resend. Called right after signup, and again for "resend".
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";
import { corsHeaders, jsonResponse } from "../_shared/cors.ts";

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: corsHeaders });

  try {
    const { email, userId } = await req.json();
    if (!email || !userId) return jsonResponse({ error: "email and userId are required" }, 400);

    const supabaseAdmin = createClient(
      Deno.env.get("SUPABASE_URL")!,
      Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!
    );

    // Confirm this is really a pending signup for this email — stops the
    // function being used to spam arbitrary addresses.
    const { data: userData, error: userErr } = await supabaseAdmin.auth.admin.getUserById(userId);
    if (userErr || !userData?.user) return jsonResponse({ error: "User not found" }, 404);
    if (userData.user.email?.toLowerCase() !== String(email).toLowerCase()) {
      return jsonResponse({ error: "Email does not match this account" }, 400);
    }

    const { data: code, error: codeErr } = await supabaseAdmin.rpc("assign_verification_code", { p_email: email });
    if (codeErr || !code) return jsonResponse({ error: codeErr?.message || "Could not assign a code" }, 500);

    const resendKey = Deno.env.get("RESEND_API_KEY")!;
    const resendRes = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: { Authorization: `Bearer ${resendKey}`, "Content-Type": "application/json" },
      body: JSON.stringify({
        from: "FoneYard <onboarding@resend.dev>",
        to: [email],
        subject: "Your FoneYard confirmation code",
        html: `<p>Your confirmation code is <strong style="font-size:20px; letter-spacing:2px;">${code}</strong>.</p><p>It expires in 15 minutes.</p>`,
      }),
    });

    if (!resendRes.ok) {
      const errText = await resendRes.text();
      return jsonResponse({ error: `Failed to send email: ${errText}` }, 500);
    }

    return jsonResponse({ ok: true });
  } catch (e) {
    return jsonResponse({ error: e instanceof Error ? e.message : "Unexpected error" }, 500);
  }
});
