import React, { useState } from "react";
import Button from "../../shared/components/Button.jsx";
import SectionTitle from "../../shared/components/SectionTitle.jsx";
import { CATEGORIES, inputStyle } from "../../shared/utils/constants.js";
import { isSpammy } from "../../shared/utils/moderation.js";

export default function CommentsHub({ comments, addComment }) {
  const [cat, setCat] = useState("Website");
  const [text, setText] = useState("");
  const [name, setName] = useState("");
  const [err, setErr] = useState("");
  const [replyTo, setReplyTo] = useState(null);
  const [replyText, setReplyText] = useState("");

  const submit = async () => {
    if (!text.trim()) { setErr("Write something first."); return; }
    const spam = isSpammy(text);
    if (spam.blocked) { setErr("This looks like spam or contains language we don't allow. Please edit and try again."); return; }
    await addComment({ category: cat, name: name || "Anonymous", text, parentId: null });
    setText(""); setErr("");
  };

  const submitReply = async (parentId) => {
    if (!replyText.trim()) return;
    const spam = isSpammy(replyText);
    if (spam.blocked) { setErr("That reply looks like spam or contains language we don't allow."); return; }
    await addComment({ category: cat, name: name || "Anonymous", text: replyText, parentId });
    setReplyText(""); setReplyTo(null);
  };

  const top = comments.filter((c) => c.category === cat && !c.parentId).sort((a, b) => b.createdAt - a.createdAt);
  const repliesOf = (id) => comments.filter((c) => c.parentId === id).sort((a, b) => a.createdAt - b.createdAt);

  return (
    <div>
      <SectionTitle eyebrow="Tell us how we're doing" title="Feedback" />
      <div style={{ display: "flex", gap: 8, marginBottom: 20, flexWrap: "wrap" }}>
        {CATEGORIES.map((c) => <Button key={c} variant={cat === c ? "primary" : "subtle"} onClick={() => setCat(c)}>{c}</Button>)}
      </div>

      <div style={{ background: "var(--paper)", border: "1px solid var(--line)", borderRadius: 14, padding: 16, marginBottom: 22 }}>
        <input style={{ ...inputStyle, marginBottom: 8 }} placeholder="Name (optional)" value={name} onChange={(e) => setName(e.target.value)} />
        <textarea style={{ ...inputStyle, minHeight: 70, marginBottom: 8 }} placeholder={`Write your ${cat.toLowerCase()} feedback...`} value={text} onChange={(e) => setText(e.target.value)} />
        {err && <div style={{ color: "var(--danger)", fontSize: 13, marginBottom: 8, fontWeight: 600 }}>{err}</div>}
        <Button onClick={submit}>Post</Button>
      </div>

      {top.length === 0 && <div style={{ color: "var(--ink-soft)" }}>No comments yet in this category.</div>}
      {top.map((c) => (
        <div key={c.id} style={{ marginBottom: 16, paddingBottom: 14, borderBottom: "1px solid var(--line)" }}>
          <div style={{ fontWeight: 700, fontSize: 14 }}>{c.name}</div>
          <div style={{ fontSize: 14, color: "var(--ink-soft)", margin: "4px 0" }}>{c.text}</div>
          <span style={{ fontSize: 12, color: "var(--gold-dark)", cursor: "pointer", fontWeight: 700 }} onClick={() => setReplyTo(replyTo === c.id ? null : c.id)}>Reply</span>

          {repliesOf(c.id).map((r) => (
            <div key={r.id} style={{ marginLeft: 20, marginTop: 10, paddingLeft: 12, borderLeft: "2px solid var(--line)" }}>
              <div style={{ fontWeight: 700, fontSize: 13 }}>{r.name}</div>
              <div style={{ fontSize: 13, color: "var(--ink-soft)" }}>{r.text}</div>
            </div>
          ))}

          {replyTo === c.id && (
            <div style={{ marginLeft: 20, marginTop: 10, display: "flex", gap: 8 }}>
              <input style={{ ...inputStyle, flex: 1 }} placeholder="Write a reply..." value={replyText} onChange={(e) => setReplyText(e.target.value)} />
              <Button onClick={() => submitReply(c.id)}>Send</Button>
            </div>
          )}
        </div>
      ))}
    </div>
  );
}
