import React from "react";
import Button from "../../shared/components/Button.jsx";
import Badge from "../../shared/components/Badge.jsx";

export default function ReportsTab({ reports, shops, onResolve, onDismiss }) {
  const shopName = (id) => shops.find((s) => s.id === id)?.name || "(deleted shop)";
  const sorted = [...reports].sort((a, b) => b.createdAt - a.createdAt);

  return (
    <div style={{ display: "grid", gap: 10 }}>
      {sorted.length === 0 && <div style={{ color: "var(--ink-soft)" }}>No reports.</div>}
      {sorted.map((r) => (
        <div key={r.id} style={{ background: "var(--paper)", border: "1px solid var(--line)", borderRadius: 12, padding: 14, display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: 10 }}>
          <div>
            <div style={{ fontWeight: 700, display: "flex", alignItems: "center", gap: 8 }}>
              {shopName(r.shopId)}
              <Badge tone={r.status === "resolved" ? "good" : "warn"}>{r.status === "resolved" ? "Resolved" : "Open"}</Badge>
            </div>
            <div style={{ fontSize: 12.5, color: "var(--ink-soft)", fontFamily: "var(--font-mono)" }}>
              Reported {new Date(r.createdAt).toLocaleString()}
            </div>
          </div>
          {r.status !== "resolved" && (
            <div style={{ display: "flex", gap: 8 }}>
              <Button variant="ghost" onClick={() => onResolve(r)}>Mark resolved</Button>
              <Button variant="danger" onClick={() => onDismiss(r)}>Dismiss</Button>
            </div>
          )}
        </div>
      ))}
    </div>
  );
}
