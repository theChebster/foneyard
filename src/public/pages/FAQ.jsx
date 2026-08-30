import React, { useState } from "react";
import SectionTitle from "../../shared/components/SectionTitle.jsx";

const ITEMS = [
  ["How do I buy a phone?", "Browse a shop, open a listing, then tap \"Chat on WhatsApp\" to message the seller directly. You arrange payment and pickup with them."],
  ["Is my payment protected by FoneYard?", "No — payment happens directly between you and the shop, off the platform. Always meet in a safe public place and inspect the phone before paying."],
  ["How do I know a shop is trustworthy?", "Check their verified badge, star rating, opening hours, and reviews from other buyers. You can also report a shop if something feels wrong."],
  ["Can I sell a used phone?", "Yes — set the condition to one of the used tiers and be accurate about it. Buyers trust honest listings."],
];

export default function FAQ() {
  const [open, setOpen] = useState(0);
  return (
    <div style={{ maxWidth: 640 }}>
      <SectionTitle eyebrow="Need to know" title="Frequently asked questions" />
      {ITEMS.map(([q, a], i) => (
        <div key={i} style={{ borderBottom: "1px solid var(--line)" }}>
          <div onClick={() => setOpen(open === i ? -1 : i)} style={{ padding: "14px 0", cursor: "pointer", fontWeight: 700, display: "flex", justifyContent: "space-between" }}>
            {q} <span style={{ color: "var(--ink-soft)" }}>{open === i ? "–" : "+"}</span>
          </div>
          {open === i && <div style={{ paddingBottom: 14, color: "var(--ink-soft)", fontSize: 14, lineHeight: 1.6 }}>{a}</div>}
        </div>
      ))}
    </div>
  );
}
