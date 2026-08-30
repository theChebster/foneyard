import React from "react";
import Button from "../../shared/components/Button.jsx";
import Badge from "../../shared/components/Badge.jsx";

export default function FeedbackTab({ comments, onDelete }) {
  const sorted = [...comments].sort((a, b) => b.createdAt - a.createdAt);
  return (
    <div style={{ display: "grid", gap: 10 }}>
      {sorted.length === 0 && <div style={{ color: "var(--ink-soft)" }}>No feedback yet.</div>}
      {sorted.map((c) => (
        <div key={c.id} style={{ background: "var(--paper)", border: "1px solid var(--line)", borderRadius: 12, padding: 14, display: "flex", justifyContent: "space-between", alignItems: "flex-start", flexWrap: "wrap", gap: 10 }}>
          <div>
            <div style={{ fontWeight: 700, display: "flex", alignItems: "center", gap: 8 }}>
              {c.name} <Badge>{c.category}</Badge> {c.parentId && <Badge tone="neutral">Reply</Badge>}
            </div>
            <div style={{ fontSize: 14, color: "var(--ink-soft)", margin: "4px 0" }}>{c.text}</div>
            <div style={{ fontSize: 12, color: "var(--ink-soft)", fontFamily: "var(--font-mono)" }}>
              {new Date(c.createdAt).toLocaleString()}
            </div>
          </div>
          <Button variant="danger" onClick={() => onDelete(c)}>Delete</Button>
        </div>
      ))}
    </div>
  );
}
