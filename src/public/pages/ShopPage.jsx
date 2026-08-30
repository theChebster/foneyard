import React, { useState } from "react";
import Button from "../../shared/components/Button.jsx";
import Badge from "../../shared/components/Badge.jsx";
import Stars from "../../shared/components/Stars.jsx";
import Field from "../../shared/components/Field.jsx";
import SectionTitle from "../../shared/components/SectionTitle.jsx";
import ListingCard from "../../shared/components/ListingCard.jsx";
import { inputStyle } from "../../shared/utils/constants.js";
import { isSpammy } from "../../shared/utils/moderation.js";

export default function ShopPage({ shop, listings, reviews, addReview, reportShop, setView, wishlist, toggleWishlist, compareIds, toggleCompare }) {
  const [showReview, setShowReview] = useState(false);
  const [rName, setRName] = useState("");
  const [rRating, setRRating] = useState(5);
  const [rText, setRText] = useState("");
  const [err, setErr] = useState("");
  const [reported, setReported] = useState(false);

  if (!shop) return <div>Shop not found.</div>;

  const submitReview = async () => {
    if (!rText.trim()) { setErr("Write a comment before submitting."); return; }
    const spam = isSpammy(rText);
    if (spam.blocked) { setErr("That review looks like spam or contains language we don't allow. Please edit it."); return; }
    await addReview(shop.id, { name: rName || "Anonymous", rating: rRating, text: rText });
    setShowReview(false); setRText(""); setRName(""); setRRating(5); setErr("");
  };

  return (
    <div>
      <div style={{ cursor: "pointer", color: "var(--ink-soft)", fontSize: 13, marginBottom: 16, fontWeight: 600 }} onClick={() => setView({ name: "home" })}>
        ← Back to all shops
      </div>

      <div style={{ background: "var(--teal)", color: "#fff", borderRadius: 16, padding: 26, marginBottom: 24 }}>
        <div style={{ display: "flex", justifyContent: "space-between", flexWrap: "wrap", gap: 16 }}>
          <div>
            <div style={{ display: "flex", alignItems: "center", gap: 10, flexWrap: "wrap" }}>
              <div style={{ fontFamily: "var(--font-display)", fontSize: 27 }}>{shop.name}</div>
              {shop.verified && <Badge tone="good">Verified</Badge>}
            </div>
            <div style={{ color: "#CFE3DF", margin: "6px 0" }}>
              {shop.location}{shop.landmark ? ` · ${shop.landmark}` : ""}
            </div>
            <div style={{ display: "flex", gap: 8, alignItems: "center", flexWrap: "wrap" }}>
              <Stars value={shop.avgRating} /> <span style={{ fontSize: 13, color: "#CFE3DF" }}>{shop.reviewCount || 0} reviews</span>
              {shop.openTime && shop.closeTime && (
                <span style={{ fontSize: 13, color: "#CFE3DF" }}>
                  · Open {shop.openTime}–{shop.closeTime}{shop.openDays?.length ? ` (${shop.openDays.join(", ")})` : ""}
                </span>
              )}
            </div>
          </div>
          <div style={{ display: "flex", gap: 8, alignItems: "flex-start" }}>
            {!reported ? (
              <Button variant="subtle" onClick={() => { reportShop(shop.id); setReported(true); }}>Report shop</Button>
            ) : (
              <span style={{ fontSize: 13, color: "#CFE3DF" }}>Thanks, we'll review this.</span>
            )}
          </div>
        </div>
        {shop.description && <p style={{ marginTop: 14, color: "#D8ECE7", lineHeight: 1.6 }}>{shop.description}</p>}
        {shop.announcement && (
          <div style={{ marginTop: 12, background: "var(--gold)", color: "#3A2405", padding: "10px 14px", borderRadius: 10, fontSize: 13, fontWeight: 700 }}>
            📣 {shop.announcement}
          </div>
        )}
      </div>

      <SectionTitle eyebrow={`${listings.length} phone${listings.length === 1 ? "" : "s"} in stock`} title="Listings" />
      {listings.length === 0 && <div style={{ color: "var(--ink-soft)", marginBottom: 30 }}>This shop hasn't listed any phones yet.</div>}
      <div
        style={{
          display: "grid",
          gridTemplateColumns: "repeat(auto-fill, minmax(180px, 1fr))",
          gap: 14,
          marginBottom: 36,
        }}
      >
        {listings.map((l) => (
          <ListingCard key={l.id} listing={l} setView={setView} wishlist={wishlist} toggleWishlist={toggleWishlist} compareIds={compareIds} toggleCompare={toggleCompare} />
        ))}
      </div>

      <div style={{ background: "var(--paper)", border: "1px solid var(--line)", borderRadius: 14, padding: 22 }}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 14, flexWrap: "wrap", gap: 10 }}>
          <div style={{ fontFamily: "var(--font-display)", fontSize: 20 }}>Reviews</div>
          {!showReview && <Button variant="ghost" onClick={() => setShowReview(true)}>Write a review</Button>}
        </div>

        {showReview && (
          <div style={{ background: "var(--cream)", border: "1px solid var(--line)", borderRadius: 12, padding: 16, marginBottom: 18 }}>
            <Field label="Your name (optional)">
              <input style={inputStyle} value={rName} onChange={(e) => setRName(e.target.value)} placeholder="Anonymous" />
            </Field>
            <Field label="Rating">
              <select style={inputStyle} value={rRating} onChange={(e) => setRRating(Number(e.target.value))}>
                {[5, 4, 3, 2, 1].map((n) => <option key={n} value={n}>{n} star{n > 1 ? "s" : ""}</option>)}
              </select>
            </Field>
            <Field label="Your review">
              <textarea style={{ ...inputStyle, minHeight: 80 }} value={rText} onChange={(e) => setRText(e.target.value)} />
            </Field>
            {err && <div style={{ color: "var(--danger)", fontSize: 13, marginBottom: 10 }}>{err}</div>}
            <div style={{ display: "flex", gap: 10 }}>
              <Button onClick={submitReview}>Post review</Button>
              <Button variant="ghost" onClick={() => setShowReview(false)}>Cancel</Button>
            </div>
          </div>
        )}

        {reviews.length === 0 && !showReview && <div style={{ color: "var(--ink-soft)", fontSize: 14 }}>No reviews yet — be the first.</div>}
        {reviews.map((r) => (
          <div key={r.id} style={{ padding: "12px 0", borderBottom: "1px solid var(--line)" }}>
            <div style={{ display: "flex", justifyContent: "space-between" }}>
              <strong style={{ fontSize: 14 }}>{r.name}</strong>
              <Stars value={r.rating} size={13} />
            </div>
            <div style={{ color: "var(--ink-soft)", fontSize: 14, marginTop: 4 }}>{r.text}</div>
          </div>
        ))}
      </div>
    </div>
  );
}
