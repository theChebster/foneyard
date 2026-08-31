import React, { useState } from "react";
import Button from "../../shared/components/Button.jsx";
import Field from "../../shared/components/Field.jsx";
import { inputStyle } from "../../shared/utils/constants.js";

export default function AdminAuth({ onLogin, onSignup, onVerifyCode, onResendCode, notAdminMessage }) {
  const [mode, setMode] = useState("login"); // login | signup | confirm
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [err, setErr] = useState("");
  const [busy, setBusy] = useState(false);
  const [code, setCode] = useState("");
  const [resent, setResent] = useState(false);
  const [pendingUserId, setPendingUserId] = useState(null);

  const submitLogin = async () => {
    if (!email || !password) { setErr("Enter your email and password."); return; }
    setErr("");
    setBusy(true);
    try {
      await onLogin(email, password);
    } catch (e) {
      setErr(e.message || "Incorrect email or password.");
    }
    setBusy(false);
  };

  const submitSignup = async () => {
    if (!email || !password) { setErr("Enter an email and password."); return; }
    if (password.length < 8) { setErr("Password should be at least 8 characters."); return; }
    setErr("");
    setBusy(true);
    try {
      const result = await onSignup(email, password);
      if (result?.needsEmailConfirm) { setPendingUserId(result.userId); setMode("confirm"); } else setMode("login");
    } catch (e) {
      setErr(e.message || "Couldn't create the account.");
    }
    setBusy(false);
  };

  const submitCode = async () => {
    const cleaned = code.trim();
    if (!/^\d{6}$/.test(cleaned)) { setErr("Enter the 6-digit code from your email."); return; }
    setErr("");
    setBusy(true);
    try {
      await onVerifyCode(email, password, pendingUserId, cleaned);
    } catch (e) {
      setErr(e.message || "That code didn't work — check it and try again.");
    }
    setBusy(false);
  };

  const resendCode = async () => {
    setErr("");
    setBusy(true);
    try {
      await onResendCode(email, pendingUserId);
      setResent(true);
      setTimeout(() => setResent(false), 5000);
    } catch (e) {
      setErr(e.message || "Couldn't resend the code. Try again shortly.");
    }
    setBusy(false);
  };

  return (
    <div style={{ maxWidth: 400, margin: "60px auto" }}>
      <div style={{ fontFamily: "var(--font-display)", fontSize: 24, marginBottom: 6 }}>
        {mode === "signup" ? "Create an admin account" : "Admin sign in"}
      </div>
      <div style={{ color: "var(--ink-soft)", fontSize: 13.5, marginBottom: 22, lineHeight: 1.6 }}>
        {mode === "confirm"
          ? "Enter the 6-digit code we emailed you to finish creating your admin account."
          : mode === "signup"
          ? "This account becomes an admin immediately after you confirm your email — no extra approval step."
          : "FoneYard admin — shop verification, reports, and feedback moderation."}
      </div>

      {notAdminMessage && (
        <div style={{ background: "#F6DCDC", color: "#8C2F2F", borderRadius: 10, padding: 12, fontSize: 13.5, marginBottom: 16, fontWeight: 600 }}>
          {notAdminMessage}
        </div>
      )}

      {mode === "confirm" && (
        <div style={{ background: "var(--paper)", border: "1px solid var(--line)", borderRadius: 14, padding: 22 }}>
          <Field label="Confirmation code">
            <input
              style={{ ...inputStyle, letterSpacing: "0.3em", fontSize: 18, textAlign: "center" }}
              inputMode="numeric"
              maxLength={6}
              placeholder="000000"
              value={code}
              onChange={(e) => setCode(e.target.value.replace(/\D/g, "").slice(0, 6))}
            />
          </Field>
          {err && <div style={{ color: "var(--danger)", fontSize: 13, marginBottom: 10, fontWeight: 600 }}>{err}</div>}
          {resent && <div style={{ color: "var(--teal)", fontSize: 13, marginBottom: 10, fontWeight: 600 }}>New code sent — check your inbox.</div>}
          <Button onClick={submitCode} disabled={busy} style={{ width: "100%" }}>{busy ? "Verifying…" : "Verify and enter admin"}</Button>
          <div style={{ display: "flex", justifyContent: "space-between", marginTop: 14 }}>
            <span style={{ fontSize: 12.5, color: "var(--ink-soft)", cursor: "pointer" }} onClick={() => { setMode("signup"); setErr(""); }}>← Edit details</span>
            <span style={{ fontSize: 12.5, color: "var(--gold-dark)", fontWeight: 700, cursor: busy ? "default" : "pointer" }} onClick={busy ? undefined : resendCode}>Resend code</span>
          </div>
        </div>
      )}

      {mode !== "confirm" && (
        <div style={{ background: "var(--paper)", border: "1px solid var(--line)", borderRadius: 14, padding: 22 }}>
          <Field label="Email"><input style={inputStyle} type="email" value={email} onChange={(e) => setEmail(e.target.value)} /></Field>
          <Field label="Password"><input style={inputStyle} type="password" value={password} onChange={(e) => setPassword(e.target.value)} /></Field>
          {err && <div style={{ color: "var(--danger)", fontSize: 13, marginBottom: 10, fontWeight: 600 }}>{err}</div>}
          <Button onClick={mode === "signup" ? submitSignup : submitLogin} disabled={busy} style={{ width: "100%" }}>
            {busy ? "Please wait…" : mode === "signup" ? "Create account" : "Sign in"}
          </Button>
          <div style={{ textAlign: "center", marginTop: 16, fontSize: 12.5, color: "var(--ink-soft)" }}>
            {mode === "signup" ? (
              <>Already have one? <span style={{ color: "var(--gold-dark)", fontWeight: 700, cursor: "pointer" }} onClick={() => { setMode("login"); setErr(""); }}>Sign in</span></>
            ) : (
              <>No account yet? <span style={{ color: "var(--gold-dark)", fontWeight: 700, cursor: "pointer" }} onClick={() => { setMode("signup"); setErr(""); }}>Create one</span></>
            )}
          </div>
        </div>
      )}
    </div>
  );
}