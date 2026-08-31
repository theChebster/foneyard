import React, { useState, useEffect, useCallback } from "react";
import { Analytics } from '@vercel/analytics/react';

import Nav from "./components/Nav.jsx";
import Home from "./pages/Home.jsx";
import ShopPage from "./pages/ShopPage.jsx";
import ListingDetail from "./pages/ListingDetail.jsx";
import WishlistPage from "./pages/WishlistPage.jsx";
import ComparePage from "./pages/ComparePage.jsx";
import CommentsHub from "./pages/CommentsHub.jsx";
import FAQ from "./pages/FAQ.jsx";

import { fetchShopsWithStats } from "../shared/data/shops.js";
import { fetchAllListings } from "../shared/data/listings.js";
import { fetchAllReviews, createReview } from "../shared/data/reviews.js";
import { fetchAllComments, createComment } from "../shared/data/comments.js";
import { createReport } from "../shared/data/reports.js";

export default function PublicApp() {
  const [view, setView] = useState({ name: "home" });
  const [shops, setShops] = useState([]);
  const [listings, setListings] = useState([]);
  const [reviews, setReviews] = useState([]);
  const [comments, setComments] = useState([]);
  const [query, setQuery] = useState("");
  const [locFilter, setLocFilter] = useState("");
  const [wishlist, setWishlist] = useState([]);
  const [compareIds, setCompareIds] = useState([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState("");

  const refreshAll = useCallback(async () => {
    try {
      const [sh, li, rv, cm] = await Promise.all([
        fetchShopsWithStats(),
        fetchAllListings(),
        fetchAllReviews(),
        fetchAllComments(),
      ]);
      // RLS already hides suspended shops from anonymous buyers, but a
      // signed-in owner viewing while suspended would still see their own —
      // filter again here to be explicit about what the public page shows.
      setShops(sh.filter((s) => !s.suspended));
      setListings(li);
      setReviews(rv);
      setComments(cm);
      setLoadError("");
    } catch (e) {
      setLoadError(e.message || "Couldn't load FoneYard right now.");
    }
    setLoading(false);
  }, []);

  useEffect(() => { refreshAll(); }, [refreshAll]);

  const addReview = async (shopId, review) => {
    await createReview(shopId, review);
    await refreshAll();
  };

  const addComment = async (comment) => {
    await createComment(comment);
    await refreshAll();
  };

  const reportShop = async (shopId) => {
    await createReport(shopId);
  };

  const toggleWishlist = (id) => setWishlist((w) => (w.includes(id) ? w.filter((x) => x !== id) : [...w, id]));
  const toggleCompare = (id) => setCompareIds((c) => (c.includes(id) ? c.filter((x) => x !== id) : c.length >= 3 ? c : [...c, id]));

  const currentShop = view.id ? shops.find((s) => s.id === view.id) : null;
  const currentListing = view.id ? listings.find((l) => l.id === view.id) : null;
  const shopForListing = currentListing ? shops.find((s) => s.id === currentListing.shopId) : null;
  const shopListings = view.id ? listings.filter((l) => l.shopId === view.id) : [];
  const shopReviews = view.id ? reviews.filter((r) => r.shopId === view.id).sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt)) : [];

  return (
    <div style={{ fontFamily: "var(--font-body)", color: "var(--ink)", maxWidth: 1080, margin: "0 auto", padding: "0 20px 60px" }}>
      <Nav view={view.name} setView={setView} wishlistCount={wishlist.length} compareCount={compareIds.length} />

      {loading && <div style={{ color: "var(--ink-soft)" }}>Loading…</div>}
      {!loading && loadError && (
        <div style={{ color: "var(--danger)", fontSize: 14, fontWeight: 600 }}>
          {loadError} — check your Supabase URL/key in .env and that the schema has been applied.
        </div>
      )}

      {!loading && !loadError && view.name === "home" && (
        <Home shops={shops} setView={setView} query={query} setQuery={setQuery} locFilter={locFilter} setLocFilter={setLocFilter} />
      )}
      {!loading && !loadError && view.name === "shop" && (
        <ShopPage
          shop={currentShop}
          listings={shopListings}
          reviews={shopReviews}
          addReview={addReview}
          reportShop={reportShop}
          setView={setView}
          wishlist={wishlist}
          toggleWishlist={toggleWishlist}
          compareIds={compareIds}
          toggleCompare={toggleCompare}
        />
      )}
      {!loading && !loadError && view.name === "listing" && (
        <ListingDetail
          listing={currentListing}
          shop={shopForListing}
          setView={setView}
          wishlist={wishlist}
          toggleWishlist={toggleWishlist}
          compareIds={compareIds}
          toggleCompare={toggleCompare}
        />
      )}
      {view.name === "wishlist" && (
        <WishlistPage listings={listings} wishlist={wishlist} setView={setView} toggleWishlist={toggleWishlist} compareIds={compareIds} toggleCompare={toggleCompare} />
      )}
      {view.name === "compare" && <ComparePage listings={listings} compareIds={compareIds} toggleCompare={toggleCompare} />}
      {view.name === "comments" && <CommentsHub comments={comments} addComment={addComment} />}
      {view.name === "faq" && <FAQ />}
      <Analytics />
    </div>
  );
}
