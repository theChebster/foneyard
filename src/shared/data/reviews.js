import { supabase } from "../utils/supabaseClient.js";

export async function fetchAllReviews() {
  const { data, error } = await supabase.from("reviews").select("*").order("created_at", { ascending: false });
  if (error) throw error;
  return (data || []).map(toCamel);
}

export async function createReview(shopId, { name, rating, text }) {
  const { data, error } = await supabase.from("reviews").insert({ shop_id: shopId, name, rating, text }).select().single();
  if (error) throw error;
  return toCamel(data);
}

function toCamel(r) {
  return { id: r.id, shopId: r.shop_id, name: r.name, rating: r.rating, text: r.text, createdAt: r.created_at };
}
