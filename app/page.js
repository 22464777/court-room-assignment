"use client";
import { useEffect, useMemo, useRef, useState } from "react";

/** ---------- Helpers ---------- */
const uid = () => Math.random().toString(36).slice(2, 9);
const GROUPS = [
  { id: "tabs", label: "Tabs" },
  { id: "prelab", label: "Pre-lab Questions" },
  { id: "escape", label: "Escape Room" },
  { id: "races", label: "Coding Races" },
];
const lsKey = (group) => `ltu:tabs:${group || "tabs"}`;

function buildStandaloneHtml(tabs) {
  const safe = tabs.length ? tabs : [{ id: "t1", title: "Step 1", content: "Write something…" }];

  const makeBtn = (t, i) => `
<button role="tab" id="tab-${i}" aria-controls="panel-${i}" aria-selected="${i===0}"
  style="padding:8px 12px;border:1px solid #888;border-radius:8px;margin:0 8px 8px 0;background:${i===0?"#e5e5e5":"#f7f7f7"};cursor:pointer"
  onclick="
    var tabs=[...this.parentElement.querySelectorAll('[role=tab]')];
    var panels=[...document.querySelectorAll('[role=tabpanel]')];
    tabs.forEach((b,idx)=>{b.setAttribute('aria-selected', b===this); b.style.background=b===this?'#e5e5e5':'#f7f7f7'; panels[idx].hidden = b!==this;});
  "
>${t.title.replace(/</g,"&lt;")}</button>`.trim();

  const makePanel = (t, i) => `
<div role="tabpanel" id="panel-${i}" aria-labelledby="tab-${i}" ${i===0?"":"hidden"}
  style="border:1px solid #888;border-radius:8px;padding:12px;min-height:120px;margin-top:10px;white-space:pre-wrap">
${t.content.replace(/</g,"&lt;")}
</div>`.trim();

  const buttons = safe.map(makeBtn).join("\n");
  const panels = safe.map(makePanel).join("\n");

  return `<!doctype html>
<html lang="en"><head>
<meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>Tabs – Hello.html</title>
</head>
<body style="font-family:Arial,Helvetica,sans-serif;line-height:1.5;margin:0;padding:24px;background:#fff;color:#111">
<header style="display:flex;justify-content:space-between;align-items:center;border-bottom:2px solid #000;padding-bottom:8px;margin-bottom:16px">
  <div style="font-weight:700">Tabs Demo</div><div>Student No: S22464777</div>
</header>
<main>
  <h1 style="margin:0 0 12px 0;font-size:20px">Generated Tabs Page</h1>
  <div role="tablist" aria-label="Steps" style="display:flex;flex-wrap:wrap">${buttons}</div>
  ${panels}
</main>
<footer style="border-top:2px solid #000;margin-top:24px;padding-top:8px;text-align:center;font-size:12px">
  © 2025 Jozsef Balint, Student No: S22464777
</footer>
</body></html>`;
}

/** ---------- Home (Tabs Builder) ---------- */
export default function Page() {
  // which category the user is building
  const [group, setGroup] = useState("tabs");
  const [tabs, setTabs] = useState([
    { id: uid(), title: "Step 1", content: "Add your instructions here." },
    { id: uid(), title: "Step 2", content: "Write step-by-step content here." },
    { id: uid(), title: "Step 3", content: "More content…" },
  ]);
  const [activeId, setActiveId] = useState(() => tabs[0]?.id ?? "");

  // refs for keyboard nav
  const tabButtonRefs = useRef([]);

  // load model per group
  useEffect(() => {
    try {
      const saved = JSON.parse(localStorage.getItem(lsKey(group)) || "null");
      if (saved && Array.isArray(saved.tabs) && saved.tabs.length) {
        setTabs(saved.tabs);
        setActiveId(saved.activeId || saved.tabs[0].id);
      } else {
        // fresh defaults for a new group
        const fresh = [
          { id: uid(), title: "Step 1", content: "" },
          { id: uid(), title: "Step 2", content: "" },
          { id: uid(), title: "Step 3", content: "" },
        ];
        setTabs(fresh);
        setActiveId(fresh[0].id);
      }
    } catch {
      /* ignore */
    }
    // reset refs on group change
    tabButtonRefs.current = [];
  }, [group]);

  // save per group
  useEffect(() => {
    localStorage.setItem(lsKey(group), JSON.stringify({ tabs, activeId }));
  }, [group, tabs, activeId]);

  const active = useMemo(() => tabs.find(t => t.id === activeId) ?? tabs[0], [tabs, activeId]);

  function addTab() {
    if (tabs.length >= 15) return;
    const t = { id: uid(), title: `Step ${tabs.length + 1}`, content: "" };
    const next = [...tabs, t];
    setTabs(next);
    setActiveId(t.id);
  }

  function removeTab(id) {
    if (tabs.length <= 1) return;
    const idx = tabs.findIndex(t => t.id === id);
    const next = tabs.filter(t => t.id !== id);
    setTabs(next);
    if (id === activeId) {
      const newIdx = Math.max(0, idx - 1);
      setActiveId(next[newIdx].id);
    }
  }

  function updateTitle(id, title) {
    setTabs(tabs.map(t => (t.id === id ? { ...t, title } : t)));
  }
  function updateContent(id, content) {
    setTabs(tabs.map(t => (t.id === id ? { ...t, content } : t)));
  }

  // builder output
  const output = useMemo(() => buildStandaloneHtml(tabs), [tabs]);

  function copyOutput() {
    navigator.clipboard.writeText(output).catch(() => {});
  }
  function downloadOutput() {
    const blob = new Blob([output], { type: "text/html;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url; a.download = "Hello.html"; a.click();
    URL.revokeObjectURL(url);
  }
  function previewOutput() {
    const blob = new Blob([output], { type: "text/html;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    window.open(url, "_blank");
    setTimeout(() => URL.revokeObjectURL(url), 4000);
  }

  // keyboard navigation for tab headers
  function onTabKeyDown(e, idx) {
    if (e.key === "ArrowRight" || e.key === "ArrowLeft") {
      e.preventDefault();
      const total = tabs.length;
      const nextIndex = e.key === "ArrowRight" ? (idx + 1) % total : (idx - 1 + total) % total;
      const nextTab = tabs[nextIndex];
      setActiveId(nextTab.id);
      tabButtonRefs.current[nextIndex]?.focus();
    }
  }

  return (
    <div>
      <h1>Homepage — Webpage Generator</h1>
      <p>
        Choose a category, edit up to 15 steps, then copy, download, or preview the generated standalone HTML (inline CSS only).
      </p>

      {/* Category selector */}
      <div style={{ display: "flex", gap: 8, marginBottom: 12 }}>
        {GROUPS.map(g => (
          <button
            key={g.id}
            onClick={() => setGroup(g.id)}
            aria-pressed={group === g.id}
            style={{
              padding: "6px 12px",
              border: "1px solid #888",
              borderRadius: 8,
              background: group === g.id ? "#e5e5e5" : "#f7f7f7",
              cursor: "pointer"
            }}
            title={`Edit ${g.label}`}
          >
            {g.label}
          </button>
        ))}
      </div>

      {/* 3-column layout */}
      <div style={{ display: "grid", gridTemplateColumns: "240px 1fr 440px", gap: "16px" }}>
        {/* Left: Tab headers */}
        <section aria-label="Tab headers" style={{ borderRight: "1px solid #bbb", paddingRight: "12px" }}>
          <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 8 }}>
            <strong>{GROUPS.find(g => g.id === group)?.label} — Steps</strong>
            <button
              onClick={addTab}
              aria-label="Add tab"
              style={{ padding: "4px 8px", border: "1px solid #888", borderRadius: 6, cursor: "pointer" }}
              disabled={tabs.length >= 15}
              title={tabs.length >= 15 ? "Max 15 tabs" : "Add tab"}
            >
              +
            </button>
          </div>

          <ul role="tablist" aria-label="Steps" style={{ listStyle: "none", padding: 0, margin: 0 }}>
            {tabs.map((t, idx) => {
              const selected = t.id === activeId;
              return (
                <li key={t.id} style={{ marginBottom: 6 }}>
                  <button
                    ref={el => (tabButtonRefs.current[idx] = el)}
                    role="tab"
                    aria-selected={selected}
                    aria-controls={`panel-${t.id}`}
                    id={`tab-${t.id}`}
                    onClick={() => setActiveId(t.id)}
                    onKeyDown={(e) => onTabKeyDown(e, idx)}
                    style={{
                      width: "100%", textAlign: "left",
                      padding: "8px 10px",
                      border: "1px solid #888",
                      borderRadius: 8,
                      background: selected ? "#e5e5e5" : "#f7f7f7",
                      cursor: "pointer"
                    }}
                  >
                    {t.title || "(untitled)"}
                  </button>
                  <div style={{ display: "flex", gap: 6, marginTop: 6 }}>
                    <input
                      aria-label={`Edit title for ${t.title || "untitled"}`}
                      value={t.title}
                      onChange={(e) => updateTitle(t.id, e.target.value)}
                      style={{ flex: 1, padding: "6px 8px", border: "1px solid #aaa", borderRadius: 6 }}
                    />
                    <button
                      onClick={() => removeTab(t.id)}
                      aria-label={`Remove ${t.title || "tab"}`}
                      title="Remove tab"
                      disabled={tabs.length <= 1}
                      style={{ padding: "6px 10px", border: "1px solid #c33", color: "#c33", borderRadius: 6, background: "#fff" }}
                    >
                      −
                    </button>
                  </div>
                </li>
              );
            })}
          </ul>
        </section>

        {/* Middle: Content editor */}
        <section aria-label="Tab content">
          <strong>Tab Content</strong>
          <div
            role="tabpanel"
            id={`panel-${active?.id}`}
            aria-labelledby={`tab-${active?.id}`}
            style={{ border: "1px solid #888", borderRadius: 8, marginTop: 8 }}
          >
            <textarea
              value={active?.content ?? ""}
              onChange={(e) => updateContent(active.id, e.target.value)}
              style={{ width: "100%", minHeight: 260, padding: 12, border: "none", borderRadius: 8, outline: "none", resize: "vertical" }}
              placeholder="Write the instructions for this step…"
            />
          </div>
        </section>

        {/* Right: Output */}
        <section aria-label="Output">
          <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
            <strong>Output</strong>
            <button onClick={copyOutput} style={{ padding: "6px 10px", border: "1px solid #888", borderRadius: 6, cursor: "pointer" }}>Copy</button>
            <button onClick={downloadOutput} style={{ padding: "6px 10px", border: "1px solid #888", borderRadius: 6, cursor: "pointer" }}>Download</button>
            <button onClick={previewOutput} style={{ padding: "6px 10px", border: "1px solid #888", borderRadius: 6, cursor: "pointer" }}>Preview</button>
          </div>
          <textarea
            readOnly
            value={output}
            style={{ width: "100%", height: 300, marginTop: 8, padding: 10, border: "1px solid #888", borderRadius: 8, fontFamily: "ui-monospace, SFMono-Regular, Menlo, Consolas, monospace", fontSize: 12 }}
          />
          <p style={{ fontSize: 12, opacity: 0.8, marginTop: 8 }}>
            Paste this into a blank file and save as <code>Hello.html</code>.
          </p>
        </section>
      </div>
    </div>
  );
}
