import React, { useState } from "react";
import Button from "../../shared/components/Button.jsx";
import Badge from "../../shared/components/Badge.jsx";
import Field from "../../shared/components/Field.jsx";
import { CONDITIONS, inputStyle } from "../../shared/utils/constants.js";

export default function Dashboard({ shop, listings, saveListing, deleteListing, updateShop, logout }) {
  const [tab, setTab] = useState("listings");
  const empty = { name: "", price: "", condition: CONDITIONS[0], specs: "", warranty: "", stockQty: 1, images: [""], negotiable: false };
  const [form, setForm] = useState(empty);
  const [editingId, setEditingId] = useState(null);
  const [bulk, setBulk] = useState("");
  const [announcement, setAnnouncement] = useState(shop.announcement || "");

  const startEdit = (l) => { setForm({ ...l, images: l.images?.length ? l.images : [""] }); setEditingId(l.id); setTab("add"); };
  const resetForm = () => { setForm(empty); setEditingId(null); };

  const submit = async () => {
    if (!form.name || !form.price) return;
    const payload = { ...form, price: Number(form.price), stockQty: Number(form.stockQty) || 0, images: form.images.filter(Boolean), views: form.views || 0, sold: !!form.sold };
    if (editingId) payload.id = editingId;
    await saveListing(payload);
    resetForm();
    setTab("listings");
  };

  const submitBulk = async () => {
    const lines = bulk.split("\n").map((l) => l.trim()).filter(Boolean);
    for (const line of lines) {
      const [name, price, condition, stockQty] = line.split(",").map((s) => s.trim());
      if (!name || !price) continue;
      await saveListing({ name, price: Number(price), condition: condition || CONDITIONS[0], stockQty: Number(stockQty) || 1, specs: "", warranty: "", images: [], negotiable: false, sold: false, views: 0 });
    }
    setBulk("");
    setTab("listings");
  };

  const soldCount = listings.filter((l) => l.sold).length;
  const totalViews = listings.reduce((a, l) => a + (l.views || 0), 0);

  return (
    <div>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: 22, flexWrap: "wrap", gap: 14 }}>
        <div>
          <div style={{ fontFamily: "var(--font-mono)", fontSize: 11.5, letterSpacing: "0.1em", textTransform: "uppercase", color: "var(--gold-dark)", fontWeight: 700, marginBottom: 4 }}>
            Shop dashboard
          </div>
          <div style={{ fontFamily: "var(--font-display)", fontSize: 27, display: "flex", alignItems: "center", gap: 10 }}>
            {shop.name} {shop.verified && <Badge tone="good">Verified</Badge>}
          </div>
        </div>
        <Button variant="ghost" onClick={logout}>Log out</Button>
      </div>

      <div style={{ display: "flex", gap: 12, marginBottom: 24, flexWrap: "wrap" }}>
        {[["Listings", listings.length], ["Sold", soldCount], ["Total views", totalViews]].map(([label, val]) => (
          <div key={label} style={{ background: "var(--paper)", border: "1px solid var(--line)", borderRadius: 12, padding: "12px 18px", minWidth: 110 }}>
            <div style={{ fontFamily: "var(--font-mono)", fontSize: 22, fontWeight: 700 }}>{val}</div>
            <div style={{ fontSize: 12, color: "var(--ink-soft)", fontWeight: 600 }}>{label}</div>
          </div>
        ))}
      </div>

      <div style={{ display: "flex", gap: 8, marginBottom: 22, flexWrap: "wrap" }}>
        {[["listings", "Listings"], ["add", editingId ? "Edit listing" : "Add listing"], ["bulk", "Bulk upload"], ["announce", "Announcement"]].map(([k, label]) => (
          <Button key={k} variant={tab === k ? "primary" : "subtle"} onClick={() => { if (k === "add") resetForm(); setTab(k); }}>{label}</Button>
        ))}
      </div>

      {tab === "listings" && (
        <div style={{ display: "grid", gap: 10 }}>
          {listings.length === 0 && <div style={{ color: "var(--ink-soft)" }}>No listings yet — add your first phone.</div>}
          {listings.map((l) => (
            <div key={l.id} style={{ background: "var(--paper)", border: "1px solid var(--line)", borderRadius: 12, padding: 14, display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: 10 }}>
              <div>
                <div style={{ fontWeight: 700, display: "flex", alignItems: "center", gap: 8 }}>{l.name} {l.sold && <Badge tone="danger">Sold</Badge>}</div>
                <div style={{ fontSize: 13, color: "var(--ink-soft)", fontFamily: "var(--font-mono)" }}>
                  GHS {Number(l.price).toLocaleString()} · {l.condition} · {l.views || 0} views · stock {l.stockQty}
                </div>
              </div>
              <div style={{ display: "flex", gap: 8 }}>
                <Button variant="ghost" onClick={() => startEdit(l)}>Edit</Button>
                <Button variant="ghost" onClick={() => saveListing({ ...l, sold: !l.sold })}>{l.sold ? "Mark available" : "Mark sold"}</Button>
                <Button variant="danger" onClick={() => deleteListing(l.id)}>Delete</Button>
              </div>
            </div>
          ))}
        </div>
      )}

      {tab === "add" && (
        <div style={{ background: "var(--paper)", border: "1px solid var(--line)", borderRadius: 14, padding: 22, maxWidth: 480 }}>
          <Field label="Phone name / model"><input style={inputStyle} value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} /></Field>
          <Field label="Price (GHS)"><input style={inputStyle} type="number" value={form.price} onChange={(e) => setForm({ ...form, price: e.target.value })} /></Field>
          <Field label="Condition">
            <select style={inputStyle} value={form.condition} onChange={(e) => setForm({ ...form, condition: e.target.value })}>
              {CONDITIONS.map((c) => <option key={c}>{c}</option>)}
            </select>
          </Field>
          <Field label="Specs"><input style={inputStyle} value={form.specs} onChange={(e) => setForm({ ...form, specs: e.target.value })} placeholder="128GB, 8GB RAM, Snapdragon 8 Gen 2" /></Field>
          <Field label="Warranty"><input style={inputStyle} value={form.warranty} onChange={(e) => setForm({ ...form, warranty: e.target.value })} placeholder="6 months shop warranty" /></Field>
          <Field label="Stock quantity"><input style={inputStyle} type="number" value={form.stockQty} onChange={(e) => setForm({ ...form, stockQty: e.target.value })} /></Field>
          <Field label="Image URLs (up to 8)">
            {form.images.map((img, i) => (
              <input key={i} style={{ ...inputStyle, marginBottom: 6 }} value={img} placeholder="https://..." onChange={(e) => { const imgs = [...form.images]; imgs[i] = e.target.value; setForm({ ...form, images: imgs }); }} />
            ))}
            {form.images.length < 8 && <Button variant="ghost" onClick={() => setForm({ ...form, images: [...form.images, ""] })}>+ Add another image</Button>}
          </Field>
          <label style={{ display: "flex", gap: 8, alignItems: "center", marginBottom: 18, fontSize: 14 }}>
            <input type="checkbox" checked={form.negotiable} onChange={(e) => setForm({ ...form, negotiable: e.target.checked })} /> Price is negotiable
          </label>
          <Button onClick={submit} style={{ width: "100%" }}>{editingId ? "Save changes" : "Add listing"}</Button>
        </div>
      )}

      {tab === "bulk" && (
        <div style={{ background: "var(--paper)", border: "1px solid var(--line)", borderRadius: 14, padding: 22, maxWidth: 520 }}>
          <div style={{ fontSize: 13, color: "var(--ink-soft)", marginBottom: 12, lineHeight: 1.6 }}>
            One phone per line: <code style={{ fontFamily: "var(--font-mono)" }}>name, price, condition, stock qty</code><br />
            Example: <code style={{ fontFamily: "var(--font-mono)" }}>iPhone 12, 3200, Used - good, 2</code>
          </div>
          <textarea style={{ ...inputStyle, minHeight: 140, marginBottom: 12, fontFamily: "var(--font-mono)" }} value={bulk} onChange={(e) => setBulk(e.target.value)} />
          <Button onClick={submitBulk}>Upload all</Button>
        </div>
      )}

      {tab === "announce" && (
        <div style={{ background: "var(--paper)", border: "1px solid var(--line)", borderRadius: 14, padding: 22, maxWidth: 480 }}>
          <Field label="Shop announcement" hint="Shown as a banner on your shop page">
            <textarea style={{ ...inputStyle, minHeight: 80 }} value={announcement} onChange={(e) => setAnnouncement(e.target.value)} placeholder="e.g. 10% off all Samsung phones this week" />
          </Field>
          <Button onClick={() => updateShop({ ...shop, announcement })}>Save announcement</Button>
        </div>
      )}
    </div>
  );
}
