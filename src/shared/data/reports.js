import { supabase } from "../utils/supabaseClient.js";

export async function createReport(shopId) {
  const { error } = await supabase.from("reports").insert({ shop_id: shopId, status: "open" });
  if (error) throw error;
}

/** Admin only — RLS hides these entirely from non-admins. */
export async function fetchReports() {
  const { data, error } = await supabase.from("reports").select("*").order("created_at", { ascending: false });
  if (error) throw error;
  return (data || []).map(toCamel);
}

export async function resolveReport(id) {
  const { error } = await supabase.from("reports").update({ status: "resolved" }).eq("id", id);
  if (error) throw error;
}

export async function dismissReport(id) {
  const { error } = await supabase.from("reports").delete().eq("id", id);
  if (error) throw error;
}

function toCamel(r) {
  return { id: r.id, shopId: r.shop_id, status: r.status, createdAt: r.created_at };
}
