import React from "react";
import Button from "../../shared/components/Button.jsx";

export default function Nav({ view, setView, wishlistCount, compareCount }) {
  const linkStyle = (name) => ({
    cursor: "pointer",
    fontSize: 13.5,
    fontWeight: 700,
    color: view === name ? "var(--ink)" : "var(--ink-soft)",
    padding: "8px 2px",
    borderBottom: view === name ? "2px solid var(--gold)" : "2px solid transparent",
  });

  return (
    <div
      style={{
        position: "sticky",
        top: 0,
        zIndex: 20,
        background: "rgba(250,246,237,0.92)",
        backdropFilter: "blur(6px)",
        display: "flex",
        alignItems: "center",
        justifyContent: "space-between",
        padding: "16px 4px",
        borderBottom: "1px solid var(--line)",
        marginBottom: 32,
        flexWrap: "wrap",
        gap: 12,
      }}
    >
      <div
        onClick={() => setView({ name: "home" })}
        style={{ display: "flex", alignItems: "center", gap: 9, cursor: "pointer" }}
      >
        <div
          style={{
            width: 30,
            height: 30,
            borderRadius: 8,
            background: "var(--teal)",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
          }}
        >
          <div style={{ width: 12, height: 12, borderRadius: 3, background: "var(--gold)" }} />
        </div>
        <div style={{ fontFamily: "var(--font-display)", fontSize: 21, fontWeight: 600, color: "var(--ink)" }}>
          Fone<span style={{ color: "var(--gold-dark)" }}>Yard</span>
        </div>
      </div>
      <div style={{ display: "flex", gap: 20, alignItems: "center", flexWrap: "wrap" }}>
        <span style={linkStyle("home")} onClick={() => setView({ name: "home" })}>Shops</span>
        <span style={linkStyle("compare")} onClick={() => setView({ name: "compare" })}>
          Compare{compareCount ? ` (${compareCount})` : ""}
        </span>
        <span style={linkStyle("wishlist")} onClick={() => setView({ name: "wishlist" })}>
          Saved{wishlistCount ? ` (${wishlistCount})` : ""}
        </span>
        <span style={linkStyle("comments")} onClick={() => setView({ name: "comments" })}>Feedback</span>
        <span style={linkStyle("faq")} onClick={() => setView({ name: "faq" })}>FAQ</span>

      </div>
    </div>
  );
}
