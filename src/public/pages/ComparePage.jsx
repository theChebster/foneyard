import React from "react";
import Button from "../../shared/components/Button.jsx";
import SectionTitle from "../../shared/components/SectionTitle.jsx";

const ROWS = ["price", "condition", "specs", "warranty", "stockQty", "negotiable"];
const LABELS = { price: "Price (GHS)", condition: "Condition", specs: "Specs", warranty: "Warranty", stockQty: "Stock", negotiable: "Negotiable" };

export default function ComparePage({ listings, compareIds, toggleCompare }) {
  const items = listings.filter((l) => compareIds.includes(l.id));
  return (
    <div>
      <SectionTitle eyebrow="Side by side" title="Compare phones" />
      {items.length === 0 && <div style={{ color: "var(--ink-soft)" }}>Add up to 3 phones from any listing to compare them here.</div>}
      {items.length > 0 && (
        <div style={{ overflowX: "auto", background: "var(--paper)", border: "1px solid var(--line)", borderRadius: 14, padding: 6 }}>
          <table style={{ width: "100%", borderCollapse: "collapse", minWidth: 480 }}>
            <thead>
              <tr>
                <td></td>
                {items.map((l) => (
                  <th key={l.id} style={{ textAlign: "left", padding: 12, fontFamily: "var(--font-display)", fontWeight: 500, fontSize: 15 }}>
                    {l.name}
                    <div><Button variant="ghost" style={{ fontSize: 11, padding: "4px 8px", marginTop: 6 }} onClick={() => toggleCompare(l.id)}>Remove</Button></div>
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {ROWS.map((r) => (
                <tr key={r} style={{ borderTop: "1px solid var(--line)" }}>
                  <td style={{ padding: "12px 10px", color: "var(--ink-soft)", fontSize: 13, fontWeight: 600 }}>{LABELS[r]}</td>
                  {items.map((l) => (
                    <td key={l.id} style={{ padding: "12px 10px", fontSize: 14, fontFamily: r === "price" ? "var(--font-mono)" : "inherit" }}>
                      {r === "negotiable" ? (l[r] ? "Yes" : "No") : (l[r] ?? "—")}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
