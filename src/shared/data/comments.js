import { supabase } from "../utils/supabaseClient.js";

export async function fetchAllComments() {
  const { data, error } = await supabase.from("comments").select("*").order("created_at", { ascending: true });
  if (error) throw error;
  return (data || []).map(toCamel);
}

export async function createComment({ category, name, text, parentId }) {
  const { data, error } = await supabase.from("comments").insert({ category, name, text, parent_id: parentId || null }).select().single();
  if (error) throw error;
  return toCamel(data);
}

export async function deleteComment(id) {
  const { error } = await supabase.from("comments").delete().eq("id", id);
  if (error) throw error;
}

function toCamel(c) {
  return { id: c.id, category: c.category, name: c.name, text: c.text, parentId: c.parent_id, createdAt: c.created_at };
}
