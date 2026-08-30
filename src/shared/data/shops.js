import { supabase } from "../utils/supabaseClient.js";

const SELECT = "id, email, role, shop_name, location, whatsapp, phone, verified, suspended, onboarded, announcement, open_time, close_time, open_days, landmark, description, created_at";

/** Shops for the public directory — only rows that have been set up as a shop. */
export async function fetchShopsWithStats() {
  const [{ data: shops, error: shopErr }, { data: reviews, error: revErr }] = await Promise.all([
    supabase.from("profiles").select(SELECT).not("shop_name", "is", null).order("created_at", { ascending: false }),
    supabase.from("reviews").select("id, shop_id, rating"),
  ]);
  if (shopErr) throw shopErr;
  if (revErr) throw revErr;
  return (shops || []).map((s) => {
    const shopReviews = (reviews || []).filter((r) => r.shop_id === s.id);
    const avg = shopReviews.length ? shopReviews.reduce((a, r) => a + r.rating, 0) / shopReviews.length : 0;
    return { ...toCamel(s), avgRating: avg, reviewCount: shopReviews.length };
  });
}

export async function fetchShopById(id) {
  const { data, error } = await supabase.from("profiles").select(SELECT).eq("id", id).maybeSingle();
  if (error) throw error;
  return data ? toCamel(data) : null;
}

/** All shops, for the admin site (RLS also returns suspended ones there since the caller is admin). */
export async function fetchAllShopsForAdmin() {
  const { data, error } = await supabase.from("profiles").select(SELECT).order("created_at", { ascending: false });
  if (error) throw error;
  return (data || []).map(toCamel);
}

export async function updateShop(id, fields) {
  const { data, error } = await supabase.from("profiles").update(toSnake(fields)).eq("id", id).select(SELECT).single();
  if (error) throw error;
  return toCamel(data);
}

export async function deleteShop(id) {
  // No FK from listings -> profiles in this schema (both point at auth.users
  // independently), so listings must be removed explicitly by the caller too.
  const { error } = await supabase.from("profiles").delete().eq("id", id);
  if (error) throw error;
}

function toSnake(f) {
  const out = {};
  if ("name" in f) out.shop_name = f.name;
  if ("location" in f) out.location = f.location;
  if ("whatsapp" in f) out.whatsapp = f.whatsapp;
  if ("phone" in f) out.phone = f.phone;
  if ("email" in f) out.email = f.email;
  if ("verified" in f) out.verified = f.verified;
  if ("suspended" in f) out.suspended = f.suspended;
  if ("onboarded" in f) out.onboarded = f.onboarded;
  if ("announcement" in f) out.announcement = f.announcement;
  if ("openTime" in f) out.open_time = f.openTime;
  if ("closeTime" in f) out.close_time = f.closeTime;
  if ("openDays" in f) out.open_days = f.openDays;
  if ("landmark" in f) out.landmark = f.landmark;
  if ("description" in f) out.description = f.description;
  return out;
}

function toCamel(s) {
  return {
    id: s.id,
    email: s.email,
    role: s.role,
    name: s.shop_name,
    location: s.location,
    whatsapp: s.whatsapp,
    phone: s.phone,
    verified: s.verified,
    suspended: s.suspended,
    onboarded: s.onboarded,
    announcement: s.announcement,
    openTime: s.open_time,
    closeTime: s.close_time,
    openDays: s.open_days || [],
    landmark: s.landmark,
    description: s.description,
    createdAt: s.created_at,
  };
}
