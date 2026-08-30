import React, { useState } from "react";
import Button from "../../shared/components/Button.jsx";
import Field from "../../shared/components/Field.jsx";
import { inputStyle, DAYS } from "../../shared/utils/constants.js";

export default function Welcome({ shop, updateShop, onDone }) {
  const [openTime, setOpenTime] = useState(shop.openTime || "09:00");
  const [closeTime, setCloseTime] = useState(shop.closeTime || "18:00");
  const [openDays, setOpenDays] = useState(shop.openDays || ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat"]);
  const [landmark, setLandmark] = useState(shop.landmark || "");
  const [description, setDescription] = useState(shop.description || "");
  const [busy, setBusy] = useState(false);

  const toggleDay = (d) => setOpenDays((cur) => (cur.includes(d) ? cur.filter((x) => x !== d) : [...cur, d]));

  const finish = async () => {
    setBusy(true);
    await updateShop({ ...shop, openTime, closeTime, openDays, landmark, description, onboarded: true });
    setBusy(false);
    onDone();
  };

  const skip = async () => {
    setBusy(true);
    await updateShop({ ...shop, onboarded: true });
    setBusy(false);
    onDone();
  };

  return (
    <div style={{ maxWidth: 560, margin: "40px auto" }}>
      <div style={{ fontFamily: "var(--font-mono)", fontSize: 11.5, letterSpacing: "0.14em", textTransform: "uppercase", color: "var(--gold-dark)", fontWeight: 700, marginBottom: 8 }}>
        Welcome to FoneYard
      </div>
      <div style={{ fontFamily: "var(--font-display)", fontSize: 26, marginBottom: 8 }}>
        {shop.name}'s stall is open
      </div>
      <div style={{ color: "var(--ink-soft)", fontSize: 14, lineHeight: 1.6, marginBottom: 26 }}>
        A couple of quick details so buyers know what to expect before you head to your dashboard.
      </div>

      <div style={{ background: "var(--paper)", border: "1px solid var(--line)", borderRadius: 14, padding: 22 }}>
        <div style={{ display: "flex", gap: 12 }}>
          <div style={{ flex: 1 }}>
            <Field label="Opens at">
              <input type="time" style={inputStyle} value={openTime} onChange={(e) => setOpenTime(e.target.value)} />
            </Field>
          </div>
          <div style={{ flex: 1 }}>
            <Field label="Closes at">
              <input type="time" style={inputStyle} value={closeTime} onChange={(e) => setCloseTime(e.target.value)} />
            </Field>
          </div>
        </div>

        <Field label="Days open">
          <div style={{ display: "flex", gap: 6, flexWrap: "wrap" }}>
            {DAYS.map((d) => (
              <span
                key={d}
                onClick={() => toggleDay(d)}
                style={{
                  cursor: "pointer",
                  fontSize: 12.5,
                  fontWeight: 700,
                  padding: "7px 12px",
                  borderRadius: 999,
                  border: "1px solid var(--line-strong)",
                  background: openDays.includes(d) ? "var(--gold)" : "#fff",
                  color: openDays.includes(d) ? "#3A2405" : "var(--ink-soft)",
                }}
              >
                {d}
              </span>
            ))}
          </div>
        </Field>

        <Field label="Landmark / how to find your stall" hint="Optional — e.g. near the taxi rank, 2nd floor">
          <input style={inputStyle} value={landmark} onChange={(e) => setLandmark(e.target.value)} placeholder="e.g. Opposite the main gate" />
        </Field>

        <Field label="Short shop description" hint="Optional — shown on your shop page">
          <textarea style={{ ...inputStyle, minHeight: 70 }} value={description} onChange={(e) => setDescription(e.target.value)} placeholder="e.g. Family-run shop specializing in unlocked Android phones since 2016." />
        </Field>

        <div style={{ display: "flex", gap: 10, marginTop: 6 }}>
          <Button onClick={finish} disabled={busy} style={{ flex: 1 }}>{busy ? "Saving…" : "Save and go to dashboard"}</Button>
        </div>
        <div style={{ textAlign: "center", marginTop: 14 }}>
          <span style={{ fontSize: 12.5, color: "var(--ink-soft)", cursor: "pointer" }} onClick={skip}>Skip for now</span>
        </div>
      </div>
    </div>
  );
}
