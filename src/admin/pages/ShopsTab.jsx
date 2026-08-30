import React from "react";
import Button from "../../shared/components/Button.jsx";
import Badge from "../../shared/components/Badge.jsx";

export default function ShopsTab({ shops, listings, onToggleVerified, onToggleSuspended, onDeleteShop }) {
  return (
    <div style={{ display: "grid", gap: 10 }}>
      {shops.length === 0 && <div style={{ color: "var(--ink-soft)" }}>No shops yet.</div>}
      {shops.map((s) => {
        const count = listings.filter((l) => l.shopId === s.id).length;
        return (
          <div key={s.id} style={{ background: "var(--paper)", border: "1px solid var(--line)", borderRadius: 12, padding: 14, display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: 10 }}>
            <div>
              <div style={{ fontWeight: 700, display: "flex", alignItems: "center", gap: 8 }}>
                {s.name}
                {s.verified && <Badge tone="good">Verified</Badge>}
                {s.suspended && <Badge tone="danger">Suspended</Badge>}
                {!s.onboarded && <Badge tone="neutral">Onboarding incomplete</Badge>}
              </div>
              <div style={{ fontSize: 13, color: "var(--ink-soft)", fontFamily: "var(--font-mono)" }}>
                {s.email} · {s.location || "no location set"} · {count} listing{count === 1 ? "" : "s"}
              </div>
            </div>
            <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
              <Button variant="ghost" onClick={() => onToggleVerified(s)}>{s.verified ? "Unverify" : "Verify"}</Button>
              <Button variant="ghost" onClick={() => onToggleSuspended(s)}>{s.suspended ? "Unsuspend" : "Suspend"}</Button>
              <Button variant="danger" onClick={() => onDeleteShop(s)}>Delete</Button>
            </div>
          </div>
        );
      })}
    </div>
  );
}
