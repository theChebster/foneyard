import React, { useState } from "react";
import Button from "../../shared/components/Button.jsx";
import Field from "../../shared/components/Field.jsx";
import { inputStyle } from "../../shared/utils/constants.js";

export default function AuthPage({ onLogin, onSignup, onVerifyCode, onResendCode, initialMode = "signup" }) {
  const [mode, setMode] = useState(initialMode);
  const [form, setForm] = useState({ shopName: "", location: "", whatsapp: "", phone: "", email: "", password: "" });
  const [step, setStep] = useState("form"); // form | confirm
  const [err, setErr] = useState("");
  const [attempts, setAttempts] = useState(0);
  const [locked, setLocked] = useState(false);
  const [busy, setBusy] = useState(false);
  const [code, setCode] = useState("");
  const [resent, setResent] = useState(false);

  const update = (k) => (e) => setForm({ ...form, [k]: e.target.value });

  const submitSignup = async () => {
    if (!form.shopName || !form.email || !form.password || !form.whatsapp) {
      setErr("Fill in shop name, email, WhatsApp number, and password.");
      return;
    }
    if (form.password.length < 6) { setErr("Password should be at least 6 characters."); return; }
    setErr("");
    setBusy(true);
    try {
      const result = await onSignup(form);
      if (result?.needsEmailConfirm) setStep("confirm");
    } catch (e) {
      setErr(e.message || "Couldn't create your account. Try again.");
    }
    setBusy(false);
  };

  const [lf, setLf] = useState({ email: "", password: "" });
  const submitLogin = async () => {
    if (locked) return;
    if (!lf.email || !lf.password) { setErr("Enter your email and password."); return; }
    setBusy(true);
    setErr("");
    try {
      await onLogin(lf.email, lf.password);
    } catch (e) {
      const next = attempts + 1;
      setAttempts(next);
      setErr(e.message || "Incorrect email or password.");
      if (next >= 5) {
        setLocked(true);
        setErr("Too many attempts. Try again in 30 seconds.");
        setTimeout(() => { setLocked(false); setAttempts(0); setErr(""); }, 30000);
      }
    }
    setBusy(false);
  };

  const submitCode = async () => {
    const cleaned = code.trim();
    if (!/^\d{6}$/.test(cleaned)) { setErr("Enter the 6-digit code from your email."); return; }
    setErr("");
    setBusy(true);
    try {
      await onVerifyCode(form.email, form.password, cleaned);
    } catch (e) {
      setErr(e.message || "That code didn't work — check it and try again.");
    }
    setBusy(false);
  };

  const resendCode = async () => {
    setErr("");
    setBusy(true);
    try {
      await onResendCode(form.email);
      setResent(true);
      setTimeout(() => setResent(false), 5000);
    } catch (e) {
      setErr(e.message || "Couldn't resend the code. Try again shortly.");
    }
    setBusy(false);
  };

  return (
    <div
      className="auth-shell"
      style={{
        display: "grid",
        gridTemplateColumns: "minmax(0,1fr) minmax(0,1.15fr)",
        gap: 0,
        maxWidth: 880,
        margin: "0 auto",
        background: "var(--paper)",
        border: "1px solid var(--line)",
        borderRadius: 18,
        overflow: "hidden",
      }}
    >
      <div
        className="auth-side"
        style={{
          background: "var(--teal)",
          backgroundImage: "radial-gradient(circle, rgba(232,185,74,0.18) 1.5px, transparent 1.5px)",
          backgroundSize: "20px 20px",
          color: "#fff",
          padding: "36px 30px",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
        }}
      >
        <div>
          <div style={{ fontFamily: "var(--font-mono)", fontSize: 11.5, letterSpacing: "0.14em", textTransform: "uppercase", color: "var(--gold)", fontWeight: 700, marginBottom: 12 }}>
            For shop owners
          </div>
          <div style={{ fontFamily: "var(--font-display)", fontSize: 26, lineHeight: 1.2, marginBottom: 14 }}>
            Get a stall in the mall
          </div>
          <div style={{ fontSize: 14, color: "#D8ECE7", lineHeight: 1.6, maxWidth: 300 }}>
            One login gives you a dashboard to list phones, run bulk uploads, post announcements, and track views — buyers reach you straight on WhatsApp.
          </div>
        </div>
        <div style={{ display: "flex", flexDirection: "column", gap: 12, marginTop: 30 }}>
          {["Free to list", "Verified badge on request", "You keep 100% of the sale"].map((t) => (
            <div key={t} style={{ display: "flex", gap: 9, alignItems: "center", fontSize: 13, color: "#EAF3F1" }}>
              <span style={{ width: 6, height: 6, borderRadius: "50%", background: "var(--gold)", flexShrink: 0 }} />
              {t}
            </div>
          ))}
        </div>
      </div>

      <div style={{ padding: "34px 32px" }}>
        <div style={{ display: "flex", gap: 4, marginBottom: 24, background: "var(--cream)", padding: 4, borderRadius: 10 }}>
          <button
            onClick={() => { setMode("signup"); setStep("form"); setErr(""); }}
            style={{
              flex: 1, padding: "9px 10px", borderRadius: 7, border: "none", cursor: "pointer",
              fontFamily: "var(--font-body)", fontSize: 13.5, fontWeight: 700,
              background: mode === "signup" ? "var(--paper)" : "transparent",
              color: mode === "signup" ? "var(--ink)" : "var(--ink-soft)",
              boxShadow: mode === "signup" ? "0 1px 3px rgba(0,0,0,0.08)" : "none",
            }}
          >
            Open a shop
          </button>
          <button
            onClick={() => { setMode("login"); setErr(""); }}
            style={{
              flex: 1, padding: "9px 10px", borderRadius: 7, border: "none", cursor: "pointer",
              fontFamily: "var(--font-body)", fontSize: 13.5, fontWeight: 700,
              background: mode === "login" ? "var(--paper)" : "transparent",
              color: mode === "login" ? "var(--ink)" : "var(--ink-soft)",
              boxShadow: mode === "login" ? "0 1px 3px rgba(0,0,0,0.08)" : "none",
            }}
          >
            Shop owner login
          </button>
        </div>

        {mode === "signup" && step === "form" && (
          <div>
            <Field label="Shop name"><input style={inputStyle} value={form.shopName} onChange={update("shopName")} placeholder="e.g. Osu Mobile Hub" /></Field>
            <Field label="Location / city"><input style={inputStyle} value={form.location} onChange={update("location")} placeholder="e.g. Accra" /></Field>
            <Field label="WhatsApp number" hint="Include country code, no spaces or +">
              <input style={inputStyle} placeholder="e.g. 233201234567" value={form.whatsapp} onChange={update("whatsapp")} />
            </Field>
            <Field label="Call phone number (optional)"><input style={inputStyle} value={form.phone} onChange={update("phone")} /></Field>
            <Field label="Email"><input style={inputStyle} type="email" value={form.email} onChange={update("email")} /></Field>
            <Field label="Password"><input style={inputStyle} type="password" value={form.password} onChange={update("password")} placeholder="At least 6 characters" /></Field>
            {err && <div style={{ color: "var(--danger)", fontSize: 13, marginBottom: 10, fontWeight: 600 }}>{err}</div>}
            <Button onClick={submitSignup} disabled={busy} style={{ width: "100%" }}>{busy ? "Creating shop…" : "Open my shop"}</Button>
          </div>
        )}

        {mode === "signup" && step === "confirm" && (
          <div>
            <div style={{ fontSize: 14, marginBottom: 14, color: "var(--ink-soft)", lineHeight: 1.6, background: "var(--cream)", border: "1px solid var(--line)", borderRadius: 10, padding: 12 }}>
              We've sent a 6-digit code to <strong style={{ color: "var(--ink)" }}>{form.email}</strong>. Enter it below to confirm your shop.
            </div>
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
            <Button onClick={submitCode} disabled={busy} style={{ width: "100%" }}>{busy ? "Verifying…" : "Verify and open my shop"}</Button>
            <div style={{ display: "flex", justifyContent: "space-between", marginTop: 14 }}>
              <span style={{ fontSize: 12.5, color: "var(--ink-soft)", cursor: "pointer" }} onClick={() => setStep("form")}>← Edit details</span>
              <span style={{ fontSize: 12.5, color: "var(--gold-dark)", fontWeight: 700, cursor: busy ? "default" : "pointer" }} onClick={busy ? undefined : resendCode}>Resend code</span>
            </div>
          </div>
        )}

        {mode === "login" && (
          <div>
            <Field label="Email"><input style={inputStyle} type="email" value={lf.email} onChange={(e) => setLf({ ...lf, email: e.target.value })} /></Field>
            <Field label="Password"><input style={inputStyle} type="password" value={lf.password} onChange={(e) => setLf({ ...lf, password: e.target.value })} /></Field>
            {err && <div style={{ color: "var(--danger)", fontSize: 13, marginBottom: 10, fontWeight: 600 }}>{err}</div>}
            <Button onClick={submitLogin} disabled={locked || busy} style={{ width: "100%" }}>{busy ? "Signing in…" : "Log in"}</Button>
            <div style={{ textAlign: "center", marginTop: 16, fontSize: 12.5, color: "var(--ink-soft)" }}>
              No shop yet?{" "}
              <span style={{ color: "var(--gold-dark)", fontWeight: 700, cursor: "pointer" }} onClick={() => { setMode("signup"); setErr(""); }}>Open one</span>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}