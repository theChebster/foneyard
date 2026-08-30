import { supabase } from "../utils/supabaseClient.js";

export async function signUp(email, password) {
  const { data, error } = await supabase.auth.signUp({ email, password });
  if (error) throw error;
  return { session: data.session, user: data.user, needsEmailConfirm: !data.session };
}

/** Verifies the 6-digit code emailed to the user after signUp(). Returns a real session on success. */
export async function verifySignupCode(email, code) {
  const { data, error } = await supabase.auth.verifyOtp({ email, token: code, type: "signup" });
  if (error) throw error;
  return data;
}

/** Re-sends the signup confirmation email (new 6-digit code) if the user didn't get it or it expired. */
export async function resendSignupCode(email) {
  const { error } = await supabase.auth.resend({ type: "signup", email });
  if (error) throw error;
}

export async function signIn(email, password) {
  const { data, error } = await supabase.auth.signInWithPassword({ email, password });
  if (error) throw error;
  return data;
}

export async function signOut() {
  await supabase.auth.signOut();
}

export async function getSession() {
  const { data } = await supabase.auth.getSession();
  return data.session;
}

/** Creates a bare profiles row for a brand-new auth user, if one doesn't exist yet. */
export async function ensureProfile(userId, email, extra = {}) {
  const { data: existing } = await supabase.from("profiles").select("id").eq("id", userId).maybeSingle();
  if (existing) return false;
  const { error } = await supabase.from("profiles").insert({ id: userId, email, ...extra });
  if (error) throw error;
  return true;
}

/** Reads the signed-in user's own role (RLS only lets you see your own row anyway). */
export async function getMyRole(userId) {
  const { data, error } = await supabase.from("profiles").select("role").eq("id", userId).maybeSingle();
  if (error || !data) return null;
  return data.role;
}