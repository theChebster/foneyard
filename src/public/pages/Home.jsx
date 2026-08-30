import React from "react";
import Badge from "../../shared/components/Badge.jsx";
import Stars from "../../shared/components/Stars.jsx";
import StallNo from "../../shared/components/StallNo.jsx";
import { inputStyle } from "../../shared/utils/constants.js";

export default function Home({ shops, setView, query, setQuery, locFilter, setLocFilter }) {
  const locations = Array.from(new Set(shops.map((s) => s.location).filter(Boolean)));
  const filtered = shops.filter((s) => {
    const matchQ = !query || s.name.toLowerCase().includes(query.toLowerCase());
    const matchLoc = !locFilter || s.location === locFilter;
    return matchQ && matchLoc;
  });

  return (
    <div>
      <div
        style={{
          background: "var(--teal)",
          backgroundImage: "radial-gradient(circle, rgba(232,185,74,0.16) 1.5px, transparent 1.5px)",
          backgroundSize: "22px 22px",
          color: "#fff",
          borderRadius: 18,
          padding: "42px 34px",
          marginBottom: 36,
          position: "relative",
          overflow: "hidden",
        }}
      >
        <div style={{ fontFamily: "var(--font-mono)", fontSize: 12, letterSpacing: "0.14em", textTransform: "uppercase", color: "var(--gold)", marginBottom: 10, fontWeight: 700 }}>
          The directory board
        </div>
        <div style={{ fontFamily: "var(--font-display)", fontSize: 34, lineHeight: 1.15, marginBottom: 10, maxWidth: 540 }}>
          A mall of phone shops, all in one place
        </div>
        <div style={{ color: "#D8ECE7", fontSize: 15, maxWidth: 480, marginBottom: 26 }}>
          Browse verified sellers, compare phones, and message the shop directly on WhatsApp — no middleman, no waiting.
        </div>
        <div style={{ display: "flex", gap: 28, flexWrap: "wrap" }}>
          {["Browse a shop's phones", "Chat with the seller on WhatsApp", "Meet up and pay them directly"].map((step, i) => (
            <div key={i} style={{ display: "flex", gap: 11, alignItems: "flex-start", maxWidth: 210 }}>
              <div style={{ fontFamily: "var(--font-mono)", fontSize: 15, fontWeight: 700, color: "var(--teal)", background: "var(--gold)", width: 24, height: 24, borderRadius: 6, display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0 }}>
                {i + 1}
              </div>
              <div style={{ fontSize: 13, color: "#EAF3F1", paddingTop: 2 }}>{step}</div>
            </div>
          ))}
        </div>
      </div>

      <div style={{ display: "flex", gap: 12, marginBottom: 22, flexWrap: "wrap", alignItems: "center" }}>
        <input
          style={{ ...inputStyle, flex: 2, minWidth: 200 }}
          placeholder="Search shops by name"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
        />
        <select style={{ ...inputStyle, flex: 1, minWidth: 160 }} value={locFilter} onChange={(e) => setLocFilter(e.target.value)}>
          <option value="">All locations</option>
          {locations.map((l) => (
            <option key={l} value={l}>{l}</option>
          ))}
        </select>
        <span style={{ fontFamily: "var(--font-mono)", fontSize: 12, color: "var(--ink-soft)", whiteSpace: "nowrap" }}>
          {filtered.length} stall{filtered.length === 1 ? "" : "s"} open
        </span>
      </div>

      {filtered.length === 0 && (
        <div style={{ color: "var(--ink-soft)", padding: 40, textAlign: "center", border: "1px dashed var(--line-strong)", borderRadius: 14 }}>
          No shops yet.
        </div>
      )}

      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(230px, 1fr))", gap: 18 }}>
        {filtered.map((s, i) => (
          <div
            key={s.id}
            onClick={() => setView({ name: "shop", id: s.id })}
            className="stall-card"
            style={{ background: "var(--paper)", border: "1px solid var(--line)", borderRadius: 14, cursor: "pointer" }}
          >
            <div style={{ padding: "16px 18px 14px" }}>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                <StallNo n={i + 1} />
                {s.verified ? <Badge tone="good">Verified</Badge> : <Badge tone="neutral">Unverified</Badge>}
              </div>
            </div>
            <div className="ticket-notch" />
            <div style={{ padding: "16px 18px 18px" }}>
              <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 6 }}>
                <div
                  style={{
                    width: 38, height: 38, borderRadius: 9, background: "var(--gold)", color: "#3A2405",
                    fontWeight: 700, display: "flex", alignItems: "center", justifyContent: "center",
                    fontFamily: "var(--font-display)", flexShrink: 0,
                  }}
                >
                  {s.name.slice(0, 1).toUpperCase()}
                </div>
                <div>
                  <div style={{ fontFamily: "var(--font-display)", fontSize: 17, lineHeight: 1.2 }}>{s.name}</div>
                  <div style={{ fontSize: 12.5, color: "var(--ink-soft)" }}>{s.location || "Location not set"}</div>
                </div>
              </div>
              <div style={{ display: "flex", alignItems: "center", gap: 8, marginTop: 10 }}>
                <Stars value={s.avgRating} />
                <span style={{ fontSize: 12, color: "var(--ink-soft)" }}>({s.reviewCount || 0})</span>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
