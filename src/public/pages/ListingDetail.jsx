import React, { useEffect, useRef } from "react";
import Button from "../../shared/components/Button.jsx";
import Badge from "../../shared/components/Badge.jsx";
import { incrementListingViews } from "../../shared/data/listings.js";

export default function ListingDetail({ listing, shop, setView, wishlist, toggleWishlist, compareIds, toggleCompare }) {
  const seenRef = useRef(false);
  useEffect(() => {
    if (listing && !seenRef.current) {
      seenRef.current = true;
      incrementListingViews(listing.id).catch(() => {});
    }
  }, [listing]);

  if (!listing) return <div>Listing not found.</div>;
  const waMsg = encodeURIComponent(`Hi, I'm interested in the ${listing.name} listed for GHS ${listing.price} on FoneYard.`);
  const waLink = shop?.whatsapp ? `https://wa.me/${shop.whatsapp.replace(/[^0-9]/g, "")}?text=${waMsg}` : null;
  const callLink = shop?.phone ? `tel:${shop.phone}` : null;
  const saved = wishlist.includes(listing.id);
  const inCompare = compareIds.includes(listing.id);

  return (
    <div>
      <div style={{ cursor: "pointer", color: "var(--ink-soft)", fontSize: 13, marginBottom: 16, fontWeight: 600 }} onClick={() => setView({ name: "shop", id: listing.shopId })}>
        ← Back to {shop?.name || "shop"}
      </div>
      <div style={{ display: "grid", gridTemplateColumns: "1.1fr 1fr", gap: 30, alignItems: "flex-start" }}>
        <div>
          <div style={{ height: 300, background: "var(--cream)", borderRadius: 14, overflow: "hidden", marginBottom: 10 }}>
            {listing.images && listing.images[0] ? (
              <img src={listing.images[0]} alt={listing.name} style={{ width: "100%", height: "100%", objectFit: "cover" }} />
            ) : (
              <div style={{ display: "flex", height: "100%", alignItems: "center", justifyContent: "center", color: "var(--ink-soft)" }}>No photo</div>
            )}
          </div>
          {listing.images && listing.images.length > 1 && (
            <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
              {listing.images.slice(1).map((img, i) => (
                <img key={i} src={img} alt="" style={{ width: 64, height: 64, objectFit: "cover", borderRadius: 8, border: "1px solid var(--line)" }} />
              ))}
            </div>
          )}
        </div>
        <div>
          {listing.sold && <div style={{ marginBottom: 10 }}><Badge tone="danger">Sold</Badge></div>}
          <div style={{ fontFamily: "var(--font-display)", fontSize: 27 }}>{listing.name}</div>
          <div style={{ fontFamily: "var(--font-mono)", fontWeight: 700, fontSize: 25, color: "var(--gold-dark)", margin: "9px 0" }}>
            GHS {Number(listing.price).toLocaleString()}
          </div>
          <div style={{ display: "flex", gap: 6, marginBottom: 16, flexWrap: "wrap" }}>
            <Badge>{listing.condition}</Badge>
            {listing.negotiable && <Badge tone="accent">Negotiable</Badge>}
            <Badge tone="neutral">{listing.views || 0} views</Badge>
          </div>
          <div style={{ background: "var(--paper)", border: "1px solid var(--line)", borderRadius: 12, padding: "4px 14px", marginBottom: 18 }}>
            {[["Specs", listing.specs], ["Warranty", listing.warranty], ["Stock", listing.stockQty ?? "—"], ["Sold by", shop?.name]].map(([k, v], i, arr) => (
              <div key={k} style={{ display: "flex", justifyContent: "space-between", padding: "11px 0", borderBottom: i < arr.length - 1 ? "1px solid var(--line)" : "none", fontSize: 14 }}>
                <span style={{ color: "var(--ink-soft)" }}>{k}</span>
                <span style={{ fontWeight: 600, textAlign: "right" }}>{v || "—"}</span>
              </div>
            ))}
          </div>
          <div style={{ display: "flex", gap: 10, flexWrap: "wrap", marginBottom: 12 }}>
            {waLink && <Button variant="whatsapp" onClick={() => window.open(waLink, "_blank")}>Chat on WhatsApp</Button>}
            {callLink && <Button variant="call" onClick={() => window.open(callLink, "_self")}>Call shop</Button>}
          </div>
          <div style={{ display: "flex", gap: 10 }}>
            <Button variant="ghost" onClick={() => toggleWishlist(listing.id)}>{saved ? "Saved ✓" : "Save for later"}</Button>
            <Button variant="ghost" onClick={() => toggleCompare(listing.id)}>{inCompare ? "In compare ✓" : "Add to compare"}</Button>
          </div>
        </div>
      </div>
    </div>
  );
}
