import React, { useState, useEffect, useCallback } from "react";

import AuthPage from "./pages/AuthPage.jsx";
import Welcome from "./pages/Welcome.jsx";
import Dashboard from "./pages/Dashboard.jsx";

import { signUp, signIn, signOut, getSession, ensureProfile, sendVerificationCode, verifySignupCode } from "../shared/data/auth.js";
import { fetchShopById, updateShop as updateShopRow } from "../shared/data/shops.js";
import { fetchListingsByShop, createListing, updateListing, deleteListing as deleteListingRow } from "../shared/data/listings.js";

// Signup collects shop details before email confirmation can happen, so
// when confirmation is required we stash them here and apply them to the
// profile on the first successful login after confirming.
const PENDING_KEY = "foneyard_pending_shop_v1";

export default function OwnersApp() {
  const [stage, setStage] = useState("checking"); // checking | login | welcome | dashboard
  const [session, setSession] = useState(null); // the shop's profile row (camelCase)
  const [listings, setListings] = useState([]);

  const refreshListings = useCallback(async (shopId) => {
    setListings(await fetchListingsByShop(shopId));
  }, []);

  const enterAsShop = useCallback(async (shop) => {
    setSession(shop);
    setStage(shop.onboarded ? "dashboard" : "welcome");
    await refreshListings(shop.id);
  }, [refreshListings]);

  // Resume an existing browser session on load (e.g. a page refresh).
  useEffect(() => {
    (async () => {
      const s = await getSession();
      if (!s) { setStage("login"); return; }
      const shop = await resolveShopForUser(s.user);
      if (shop) await enterAsShop(shop); else setStage("login");
    })();
  }, [enterAsShop]);

  async function resolveShopForUser(user) {
    let shop = await fetchShopById(user.id);
    if (!shop) {
      const pending = readPending(user.email);
      await ensureProfile(user.id, user.email, pending ? toShopColumns(pending) : {});
      shop = await fetchShopById(user.id);
      if (pending) clearPending();
    }
    return shop;
  }

  const onSignup = async (form) => {
    const { user } = await signUp(form.email, form.password);
    await signOut(); // don't let Supabase's own auto-session grant access before our code is verified
    stashPending({ ...form, userId: user.id });
    await sendVerificationCode(form.email, user.id);
    return { needsEmailConfirm: true };
  };

  const onVerifyCode = async (email, password, code) => {
    const pending = readPending(email);
    if (!pending?.userId) throw new Error("That signup session expired — please sign up again.");
    await verifySignupCode(email, pending.userId, code);
    const { user } = await signIn(email, password);
    await ensureProfile(user.id, user.email, toShopColumns(pending));
    clearPending();
    const shop = await fetchShopById(user.id);
    await enterAsShop(shop);
  };

  const onResendCode = async (email) => {
    const pending = readPending(email);
    if (!pending?.userId) throw new Error("That signup session expired — please sign up again.");
    await sendVerificationCode(email, pending.userId);
  };

  const onLogin = async (email, password) => {
    const { user } = await signIn(email, password);
    const shop = await resolveShopForUser(user);
    if (!shop) throw new Error("Couldn't set up your shop profile. Try again.");
    await enterAsShop(shop);
  };

  const updateShop = async (shop) => {
    const saved = await updateShopRow(shop.id, shop);
    setSession(saved);
    if (saved.onboarded && stage === "welcome") setStage("dashboard");
  };

  const saveListing = async (listing) => {
    if (listing.id) {
      await updateListing(listing.id, listing);
    } else {
      await createListing(session.id, listing);
    }
    await refreshListings(session.id);
  };

  const deleteListing = async (id) => {
    await deleteListingRow(id);
    await refreshListings(session.id);
  };

  const logout = async () => {
    await signOut();
    setSession(null);
    setListings([]);
    setStage("login");
  };

  if (stage === "checking") return null;

  return (
    <div style={{ fontFamily: "var(--font-body)", color: "var(--ink)", maxWidth: 1080, margin: "0 auto", padding: "24px 20px 60px" }}>
      <div style={{ display: "flex", alignItems: "center", gap: 9, cursor: "default", marginBottom: 28 }}>
        <div style={{ width: 30, height: 30, borderRadius: 8, background: "var(--teal)", display: "flex", alignItems: "center", justifyContent: "center" }}>
          <div style={{ width: 12, height: 12, borderRadius: 3, background: "var(--gold)" }} />
        </div>
        <div style={{ fontFamily: "var(--font-display)", fontSize: 21, fontWeight: 600, color: "var(--ink)" }}>
          Fone<span style={{ color: "var(--gold-dark)" }}>Yard</span>{" "}
          <span style={{ fontSize: 13, color: "var(--ink-soft)", fontWeight: 700 }}>for shop owners</span>
        </div>
      </div>

      {stage === "login" && <AuthPage initialMode="signup" onLogin={onLogin} onSignup={onSignup} onVerifyCode={onVerifyCode} onResendCode={onResendCode} />}
      {stage === "welcome" && session && <Welcome shop={session} updateShop={updateShop} onDone={() => setStage("dashboard")} />}
      {stage === "dashboard" && session && (
        <Dashboard
          shop={session}
          listings={listings}
          saveListing={saveListing}
          deleteListing={deleteListing}
          updateShop={updateShop}
          logout={logout}
        />
      )}
    </div>
  );
}

function toShopColumns(form) {
  return { shop_name: form.shopName, location: form.location, whatsapp: form.whatsapp, phone: form.phone };
}

function stashPending(form) {
  try { localStorage.setItem(PENDING_KEY, JSON.stringify(form)); } catch (e) { /* ignore */ }
}
function readPending(email) {
  try {
    const raw = localStorage.getItem(PENDING_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    return parsed.email === email ? parsed : null;
  } catch (e) {
    return null;
  }
}
function clearPending() {
  try { localStorage.removeItem(PENDING_KEY); } catch (e) { /* ignore */ }
}