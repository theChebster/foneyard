import React from "react";
import SectionTitle from "../../shared/components/SectionTitle.jsx";
import ListingCard from "../../shared/components/ListingCard.jsx";

export default function WishlistPage({ listings, wishlist, setView, toggleWishlist, compareIds, toggleCompare }) {
  const items = listings.filter((l) => wishlist.includes(l.id));
  return (
    <div>
      <SectionTitle eyebrow="Your list" title="Saved phones" />
      {items.length === 0 && <div style={{ color: "var(--ink-soft)" }}>Nothing saved yet. Tap "Save" on a listing to add it here.</div>}
      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(180px, 1fr))", gap: 14 }}>
        {items.map((l) => (
          <ListingCard key={l.id} listing={l} setView={setView} wishlist={wishlist} toggleWishlist={toggleWishlist} compareIds={compareIds} toggleCompare={toggleCompare} />
        ))}
      </div>
    </div>
  );
}
