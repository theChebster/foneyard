import React, { useState } from "react";
import Button from "../../shared/components/Button.jsx";
import Field from "../../shared/components/Field.jsx";
import { inputStyle } from "../../shared/utils/constants.js";

export default function AdminAuth({ onLogin, onSignup, notAdminMessage }) {
  const [mode, setMode] = useState("login"); // login | signup | confirm
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [err, setErr] = useState("");
  const [busy, setBusy] = useState(false);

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
      if (result?.needsEmailConfirm) setMode("confirm"); else setMode("login");
    } catch (e) {
      setErr(e.message || "Couldn't create the account.");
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
          ? "Check your email for a confirmation link, then come back and sign in."
          : mode === "signup"
          ? "This creates an ordinary account — an existing admin still has to grant it admin access in Supabase before it can do anything here."
          : "FoneYard admin — shop verification, reports, and feedback moderation."}
      </div>

      {notAdminMessage && (
        <div style={{ background: "#F6DCDC", color: "#8C2F2F", borderRadius: 10, padding: 12, fontSize: 13.5, marginBottom: 16, fontWeight: 600 }}>
          {notAdminMessage}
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
