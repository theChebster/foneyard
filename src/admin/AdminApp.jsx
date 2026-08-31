import React, { useState, useEffect, useCallback } from "react";
import Button from "../shared/components/Button.jsx";
import AdminAuth from "./pages/AdminAuth.jsx";
import ShopsTab from "./pages/ShopsTab.jsx";
import ReportsTab from "./pages/ReportsTab.jsx";
import FeedbackTab from "./pages/FeedbackTab.jsx";

import { signUp, signIn, signOut, getSession, ensureProfile, getMyRole, sendVerificationCode, verifySignupCode } from "../shared/data/auth.js";
import { fetchAllShopsForAdmin, updateShop as updateShopRow, deleteShop as deleteShopRow } from "../shared/data/shops.js";
import { fetchAllListings, deleteListingsByShop } from "../shared/data/listings.js";
import { fetchReports, resolveReport, dismissReport } from "../shared/data/reports.js";
import { fetchAllComments, deleteComment } from "../shared/data/comments.js";

export default function AdminApp() {
  const [stage, setStage] = useState("checking"); // checking | gate | dashboard
  const [notAdminMessage, setNotAdminMessage] = useState("");
  const [tab, setTab] = useState("shops");

  const [shops, setShops] = useState([]);
  const [listings, setListings] = useState([]);
  const [reports, setReports] = useState([]);
  const [comments, setComments] = useState([]);

  const refreshAll = useCallback(async () => {
    const [sh, li, rp, cm] = await Promise.all([
      fetchAllShopsForAdmin(),
      fetchAllListings(),
      fetchReports(),
      fetchAllComments(),
    ]);
    setShops(sh);
    setListings(li);
    setReports(rp);
    setComments(cm);
  }, []);

  const tryEnter = useCallback(async (userId) => {
    const role = await getMyRole(userId);
    if (role === "admin") {
      setStage("dashboard");
      await refreshAll();
    } else {
      setNotAdminMessage("This account isn't an admin yet. Ask an existing admin to grant access in Supabase.");
      setStage("gate");
    }
  }, [refreshAll]);

  useEffect(() => {
    (async () => {
      const s = await getSession();
      if (!s) { setStage("gate"); return; }
      await tryEnter(s.user.id);
    })();
  }, [tryEnter]);

  const onLogin = async (email, password) => {
    const { user } = await signIn(email, password);
    await tryEnter(user.id);
  };

  const onSignup = async (email, password) => {
    const { user } = await signUp(email, password);
    await signOut(); // don't let Supabase's own auto-session grant access before our code is verified
    await sendVerificationCode(email, user.id);
    return { needsEmailConfirm: true, userId: user.id };
  };

  const onVerifyCode = async (email, password, userId, code) => {
    await verifySignupCode(email, userId, code);
    const { user } = await signIn(email, password);
    await ensureProfile(user.id, user.email, { role: "admin" });
    await tryEnter(user.id);
  };

  const onResendCode = async (email, userId) => {
    await sendVerificationCode(email, userId);
  };

  const logout = async () => { await signOut(); setStage("gate"); setNotAdminMessage(""); };

  const onToggleVerified = async (shop) => { await updateShopRow(shop.id, { verified: !shop.verified }); await refreshAll(); };
  const onToggleSuspended = async (shop) => { await updateShopRow(shop.id, { suspended: !shop.suspended }); await refreshAll(); };

  const onDeleteShop = async (shop) => {
    if (!window.confirm(`Delete ${shop.name || shop.email} and all of its listings? This can't be undone.`)) return;
    await deleteListingsByShop(shop.id);
    await deleteShopRow(shop.id);
    await refreshAll();
  };

  const onResolveReport = async (report) => { await resolveReport(report.id); await refreshAll(); };
  const onDismissReport = async (report) => { await dismissReport(report.id); await refreshAll(); };
  const onDeleteComment = async (comment) => { await deleteComment(comment.id); await refreshAll(); };

  if (stage === "checking") return null;

  if (stage === "gate") {
    return (
      <div style={{ fontFamily: "var(--font-body)", color: "var(--ink)", maxWidth: 1080, margin: "0 auto", padding: "0 20px" }}>
        <AdminAuth onLogin={onLogin} onSignup={onSignup} onVerifyCode={onVerifyCode} onResendCode={onResendCode} notAdminMessage={notAdminMessage} />
      </div>
    );
  }

  const openReportCount = reports.filter((r) => r.status !== "resolved").length;

  return (
    <div style={{ fontFamily: "var(--font-body)", color: "var(--ink)", maxWidth: 1080, margin: "0 auto", padding: "24px 20px 60px" }}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 24, flexWrap: "wrap", gap: 12 }}>
        <div style={{ fontFamily: "var(--font-display)", fontSize: 24 }}>
          Fone<span style={{ color: "var(--gold-dark)" }}>Yard</span>{" "}
          <span style={{ fontSize: 13, color: "var(--ink-soft)", fontWeight: 700 }}>admin</span>
        </div>
        <Button variant="ghost" onClick={logout}>Log out</Button>
      </div>

      <div style={{ display: "flex", gap: 8, marginBottom: 22, flexWrap: "wrap" }}>
        <Button variant={tab === "shops" ? "primary" : "subtle"} onClick={() => setTab("shops")}>Shops ({shops.length})</Button>
        <Button variant={tab === "reports" ? "primary" : "subtle"} onClick={() => setTab("reports")}>Reports{openReportCount ? ` (${openReportCount})` : ""}</Button>
        <Button variant={tab === "feedback" ? "primary" : "subtle"} onClick={() => setTab("feedback")}>Feedback ({comments.length})</Button>
      </div>

      {tab === "shops" && (
        <ShopsTab shops={shops} listings={listings} onToggleVerified={onToggleVerified} onToggleSuspended={onToggleSuspended} onDeleteShop={onDeleteShop} />
      )}
      {tab === "reports" && (
        <ReportsTab reports={reports} shops={shops} onResolve={onResolveReport} onDismiss={onDismissReport} />
      )}
      {tab === "feedback" && (
        <FeedbackTab comments={comments} onDelete={onDeleteComment} />
      )}
    </div>
  );
}