import { supabase } from "../utils/supabaseClient.js";

export async function fetchAllListings() {
  const { data, error } = await supabase.from("listings").select("*").order("created_at", { ascending: false });
  if (error) throw error;
  return (data || []).map(toCamel);
}

export async function fetchListingsByShop(shopId) {
  const { data, error } = await supabase.from("listings").select("*").eq("user_id", shopId).order("created_at", { ascending: false });
  if (error) throw error;
  return (data || []).map(toCamel);
}

export async function createListing(shopId, fields) {
  const { data, error } = await supabase.from("listings").insert({ user_id: shopId, ...toSnake(fields) }).select().single();
  if (error) throw error;
  return toCamel(data);
}

export async function updateListing(id, fields) {
  const { data, error } = await supabase.from("listings").update(toSnake(fields)).eq("id", id).select().single();
  if (error) throw error;
  return toCamel(data);
}

export async function deleteListing(id) {
  const { error } = await supabase.from("listings").delete().eq("id", id);
  if (error) throw error;
}

export async function deleteListingsByShop(shopId) {
  const { error } = await supabase.from("listings").delete().eq("user_id", shopId);
  if (error) throw error;
}

/** Bumps the view count via a SECURITY DEFINER RPC — works for anonymous buyers too. */
export async function incrementListingViews(id) {
  const { error } = await supabase.rpc("increment_listing_views", { listing_id: id });
  if (error) throw error;
}

/** Uploads a single image file from the owner's device to Storage and returns its public URL. */
export async function uploadListingImage(shopId, file) {
  const ext = file.name.split(".").pop() || "jpg";
  const path = `${shopId}/${crypto.randomUUID()}.${ext}`;
  const { error } = await supabase.storage.from("listing-images").upload(path, file, {
    cacheControl: "3600",
    upsert: false,
  });
  if (error) throw error;
  const { data } = supabase.storage.from("listing-images").getPublicUrl(path);
  return data.publicUrl;
}

/** Deletes a previously-uploaded listing image given its public URL. */
export async function deleteListingImage(publicUrl) {
  const marker = "/listing-images/";
  const idx = publicUrl.indexOf(marker);
  if (idx === -1) return; // not one of our storage URLs — nothing to clean up
  const path = publicUrl.slice(idx + marker.length);
  await supabase.storage.from("listing-images").remove([path]);
}

function toSnake(f) {
  const out = {};
  if ("name" in f) out.name = f.name;
  if ("price" in f) out.price = f.price;
  if ("condition" in f) out.condition = f.condition;
  if ("specs" in f) out.specs = f.specs;
  if ("warranty" in f) out.warranty = f.warranty;
  if ("stockQty" in f) out.stock_qty = f.stockQty;
  if ("images" in f) out.images = f.images;
  if ("negotiable" in f) out.negotiable = f.negotiable;
  if ("sold" in f) out.sold = f.sold;
  if ("views" in f) out.views = f.views;
  return out;
}

function toCamel(l) {
  return {
    id: l.id,
    shopId: l.user_id,
    name: l.name,
    price: l.price,
    condition: l.condition,
    specs: l.specs,
    warranty: l.warranty,
    stockQty: l.stock_qty,
    images: l.images || [],
    negotiable: l.negotiable,
    sold: l.sold,
    views: l.views,
    createdAt: l.created_at,
  };
}