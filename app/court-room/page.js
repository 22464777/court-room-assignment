'use client';
import { useEffect, useRef, useState } from 'react';

// format seconds as mm:ss
function fmt(t) {
  const m = Math.floor(t / 60).toString().padStart(2, '0');
  const s = (t % 60).toString().padStart(2, '0');
  return `${m}:${s}`;
}

export default function Page() {
  // ===== TIMER =====
  const [seconds, setSeconds] = useState(0);
  const [running, setRunning] = useState(false);
  const tickRef = useRef(null);

  // live refs so setTimeout/setInterval always see the latest values
  const secondsRef = useRef(0);
  useEffect(() => { secondsRef.current = seconds; }, [seconds]);

  useEffect(() => {
    if (!running) return;
    tickRef.current = setInterval(() => setSeconds(s => s + 1), 1000);
    return () => clearInterval(tickRef.current);
  }, [running]);

  function handleStart() { setRunning(true); }
  function handlePause() { setRunning(false); }
  function handleReset() {
    setRunning(false);
    setSeconds(0);
    setTasks(baseTasks());
    setMessages([]);
    setCourtOpen(false);
    setCourtReason('');
  }

  // ===== TASKS / STAGES =====
  function baseTasks() {
    return [
      { id: 'alt',   label: 'Fix alt in img1 (Accessibility)', done: false, firstWarnAt: null, urgentSent: false, fined: false },
      { id: 'input', label: 'Fix input validation (Security)', done: false, firstWarnAt: null, urgentSent: false, fined: false },
      { id: 'login', label: 'Fix user login (Usability)',      done: false, firstWarnAt: null, urgentSent: false, fined: false },
    ];
  }
  const [tasks, setTasks] = useState(baseTasks());
  const tasksRef = useRef(tasks);
  useEffect(() => { tasksRef.current = tasks; }, [tasks]);

  function completeTask(id) {
    setTasks(ts => ts.map(t => t.id === id ? { ...t, done: true } : t));
  }
  const doneCount = tasks.filter(t => t.done).length;

  function labelFor(id) {
    const t = tasksRef.current.find(x => x.id === id);
    return t ? t.label : id;
  }

  // ===== INTERRUPTS =====
  const [messages, setMessages] = useState([]);
  const msgTimerRef = useRef(null);

  // schedule one interrupt, then chain (every 20–30s)
  function scheduleNextInterrupt() {
    const wait = 20000 + Math.floor(Math.random() * 10000); // 20–30s
    msgTimerRef.current = setTimeout(() => {
      // 70%: task-related (pending only); 30%: harmless chatter
      const r = Math.random();
      if (r < 0.7) {
        const pending = tasksRef.current.filter(t => !t.done && !t.fined);
        if (pending.length > 0) {
          const t = pending[Math.floor(Math.random() * pending.length)];
          setMessages(m => [...m, `[${fmt(secondsRef.current)}] "${labelFor(t.id)}"`]);
          // first time we see this task, stamp warning time
          setTasks(ts => ts.map(x =>
            (x.id === t.id && x.firstWarnAt == null)
              ? { ...x, firstWarnAt: secondsRef.current }
              : x
          ));
        } else {
          setMessages(m => [...m, `[${fmt(secondsRef.current)}] Family: "Can you pick up the kids after work?"`]);
        }
      } else {
        setMessages(m => [...m, `[${fmt(secondsRef.current)}] Family: "Can you pick up the kids after work?"`]);
      }
      scheduleNextInterrupt();
    }, wait);
  }

  useEffect(() => {
    if (running) {
      msgTimerRef.current = setTimeout(() => scheduleNextInterrupt(), 3000);
    } else {
      clearTimeout(msgTimerRef.current);
    }
    return () => clearTimeout(msgTimerRef.current);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [running]);

  // ===== COURT: URGENT at 2m, FINE at 4m =====
  const [courtOpen, setCourtOpen] = useState(false);
  const [courtReason, setCourtReason] = useState('');

  useEffect(() => {
    if (!running) return;
    const checker = setInterval(() => {
      const now = secondsRef.current;

      setTasks(ts => {
        let urgentId = null;
        let fineId = null;
        let reason = '';

        const next = ts.map(t => {
          if (t.done || t.firstWarnAt == null) return t;
          const elapsed = now - t.firstWarnAt;
          if (elapsed >= 120 && !t.urgentSent && !t.fined) urgentId = t.id; // 2 min
          if (elapsed >= 240 && !t.fined) {                                 // 4 min
            fineId = t.id;
            reason = t.label;
          }
          return t;
        });

        if (urgentId) {
          setMessages(m => [...m, `[${fmt(now)}] ⚠️ URGENT: ${labelFor(urgentId)} (still unresolved)`]);
          return next.map(t => t.id === urgentId ? { ...t, urgentSent: true } : t);
        }

        if (fineId) {
          setMessages(m => [...m, `[${fmt(now)}] ⚖️ COURT: Ignored too long → ${reason}`]);
          setCourtReason(reason);
          setCourtOpen(true);
          return next.map(t => t.id === fineId ? { ...t, fined: true } : t);
        }

        return next;
      });
    }, 2000);

    return () => clearInterval(checker);
  }, [running]);

  // ===== OUTPUT GENERATOR (HTML + inline JS) =====
  const [note, setNote] = useState('Hello from Court Room');

  function buildHtml() {
    return `<!doctype html>
<html><head><meta charset="utf-8"><title>Court Room Widget</title></head>
<body style="font-family:Arial,Helvetica,sans-serif;margin:0;padding:16px;background:#fafafa;">
  <h1 style="margin:0 0 12px 0;font-size:20px;">Court Room Widget</h1>
  <div id="app" style="border:1px solid #ddd;padding:12px;border-radius:8px;">
    <p id="msg" style="margin:0 0 8px 0;">${note.replaceAll('<','&lt;')}</p>
    <button id="btn" style="padding:8px 12px;border:1px solid #888;border-radius:6px;background:#fff;cursor:pointer;">Click Me</button>
  </div>
  <script>
    (function(){
      var btn = document.getElementById('btn');
      var msg = document.getElementById('msg');
      var clicks = 0;
      btn.addEventListener('click', function(){
        clicks++;
        msg.textContent = 'Clicked ' + clicks + ' time' + (clicks===1?'':'s');
      });
      btn.setAttribute('aria-pressed','false');
      btn.addEventListener('mousedown', function(){ btn.setAttribute('aria-pressed','true'); });
      btn.addEventListener('mouseup', function(){ btn.setAttribute('aria-pressed','false'); });
    })();
  </script>
</body></html>`;
  }

  // Copy with secure-context check + fallback for LAN/HTTP
  async function copyHtml() {
    const txt = buildHtml();
    try {
      if (window.isSecureContext && navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(txt);
      } else {
        const ta = document.createElement('textarea');
        ta.value = txt;
        ta.setAttribute('readonly', '');
        ta.style.position = 'fixed';
        ta.style.top = '-1000px';
        document.body.appendChild(ta);
        ta.focus();
        ta.select();
        document.execCommand('copy');
        document.body.removeChild(ta);
      }
      alert('HTML + JS copied. Paste into a new file (e.g., Hello.html) and open it.');
    } catch (e) {
      console.error(e);
      alert('Copy failed. Select all and copy manually.');
    }
  }
  function downloadHtml() {
    const txt = buildHtml();
    const blob = new Blob([txt], { type: 'text/html' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'court-room.html';
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
  }

  // Save to DB
  async function saveToDb() {
    try {
      const res = await fetch('/api/outputs', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ scenario: 'court-room', content: buildHtml() })
      });
      if (!res.ok) throw new Error('Request failed');
      const row = await res.json();
      const url = `/api/pages/${row.id}`;
      if (confirm(`Saved!\nID: ${row.id}\n\nOpen the page now?`)) {
        window.open(url, '_blank');
      }
    } catch (e) {
      console.error(e);
      alert('Save failed: ' + e.message);
    }
  }

  // ===== BACKGROUND TOGGLE =====
  const [bg, setBg] = useState('court'); // 'court' | 'desk'
  const pageWrap = {
    minHeight: '100vh',
    backgroundImage: `url(${bg === 'court' ? '/bg-court.jpg' : '/bg-desk.jpg'})`,
    backgroundSize: 'cover',
    backgroundPosition: 'center',
    backgroundAttachment: 'fixed'
  };

  // ===== RENDER =====
  return (
    <div style={pageWrap}>
      <main style={{ padding: 24, background:'rgba(255,255,255,0.92)' }}>
        {/* Background switcher */}
        <div style={{ display:'flex', gap:8, justifyContent:'flex-end', marginBottom:12 }}>
          <button onClick={() => setBg('court')} style={btn}>Court bg</button>
          <button onClick={() => setBg('desk')} style={btn}>Desk bg</button>
        </div>

        {/* TIMER */}
        <section aria-labelledby="timer-title" style={panel(820)}>
          <h2 id="timer-title" style={h2}>Timer</h2>
          <p style={{ fontSize:28, margin:0, marginBottom:12 }}><strong>{fmt(seconds)}</strong></p>
          {!running ? (
            <button onClick={handleStart} style={btn}>Start</button>
          ) : (
            <button onClick={handlePause} style={btn}>Pause</button>
          )}
          <button onClick={handleReset} style={{ ...btn, marginLeft: 8 }}>Reset</button>
        </section>

        {/* STAGES / TASKS */}
        <section aria-labelledby="tasks-title" style={panel(820)}>
          <h2 id="tasks-title" style={h2}>
            Stages / Tasks <span style={{ color:'#666', fontWeight:'normal' }}>({doneCount}/3 done)</span>
          </h2>
          <ul style={{ margin:0, paddingLeft:18 }}>
            {tasks.map(t => (
              <li key={t.id} style={{ marginBottom:10 }}>
                {t.done ? '✅' : t.fined ? '⚖️' : '⏳'} {t.label}
                {t.firstWarnAt != null && !t.done && !t.fined && (
                  <em style={{ marginLeft: 8, color: '#555' }}>
                    (warned at {fmt(t.firstWarnAt)})
                  </em>
                )}
                {!t.done && !t.fined && (
                  <button onClick={() => completeTask(t.id)} style={{ ...btn, marginLeft:8 }}>
                    Mark done
                  </button>
                )}
              </li>
            ))}
          </ul>
          <p style={{ marginTop:12, color:'#666' }}>
            Only task messages (alt / input / login) escalate. “Family” chatter never escalates.
          </p>
        </section>

        {/* INTERRUPTS */}
        <section aria-labelledby="ints-title" style={panel(820)}>
          <h2 id="ints-title" style={h2}>Interrupts</h2>
          <ul style={{ margin:0, paddingLeft:18, maxHeight:200, overflow:'auto', border:'1px solid #eee', borderRadius:8, padding:8 }}>
            {messages.map((m, i) => <li key={i} style={{ marginBottom:6 }}>{m}</li>)}
          </ul>
          <p style={{ marginTop:8, color:'#666' }}>
            Messages arrive every 20–30 seconds while the timer is running. Task messages target only pending tasks.
          </p>
        </section>

        {/* OUTPUT GENERATOR */}
        <section aria-labelledby="gen-title" style={panel(820)}>
          <h2 id="gen-title" style={h2}>HTML + JS Output Generator</h2>

          <label style={{ display:'block', marginBottom:8 }}>
            Note shown inside widget:
            <input
              value={note}
              onChange={e => setNote(e.target.value)}
              style={{ display:'block', width:'100%', padding:8, marginTop:6, border:'1px solid #ccc', borderRadius:6 }}
              aria-label="Note"
            />
          </label>

          <div style={{ display:'flex', gap:8, marginBottom:8 }}>
            <button onClick={copyHtml} style={btn}>Copy HTML + JS</button>
            <button onClick={saveToDb} style={btn}>Save</button>
            <button onClick={downloadHtml} style={btn}>Download .html</button>
          </div>

          <textarea
            readOnly
            value={buildHtml()}
            style={{ width:'100%', height:260, padding:12, border:'1px solid #ddd', borderRadius:8, fontFamily:'monospace', fontSize:12 }}
            aria-label="Generated HTML"
          />
          <p style={{ marginTop:8, color:'#666' }}>
            Copy and paste into a blank file (e.g., <code>Hello.html</code>) or a Moodle HTML block.
          </p>
        </section>

        {/* COURT MODAL */}
        {courtOpen && (
          <div
            role="dialog" aria-modal="true"
            style={{
              position:'fixed', inset:0, background:'rgba(0,0,0,0.45)',
              display:'flex', alignItems:'center', justifyContent:'center', padding:16
            }}
            onClick={() => setCourtOpen(false)}
          >
            <div
              onClick={e => e.stopPropagation()}
              style={{ background:'#fff', borderRadius:12, padding:20, width:'min(560px, 92vw)', border:'2px solid #111' }}
            >
              <h2 style={{ marginTop:0 }}>⚖️ Court Session</h2>
              <p>You are fined for ignoring: <strong>{courtReason}</strong></p>
              <ul>
                <li>Accessibility ignored → “breaking the Disability Act”.</li>
                <li>Input validation ignored → “laws of tort” (security negligence).</li>
                <li>User login ignored → users can’t access → “bankruptcy”.</li>
              </ul>
              <button onClick={() => setCourtOpen(false)} style={btn}>Close</button>
            </div>
          </div>
        )}
      </main>
    </div>
  );
}

// little style helpers
const btn  = { padding:'8px 12px', border:'1px solid #888', borderRadius:8, background:'#fff', cursor:'pointer' };
const h2   = { margin:0, marginBottom:8, fontSize:18 };
function panel(maxWidth) {
  return { background:'#fefefe', border:'1px solid #e9e9e9', borderRadius:12, padding:16, maxWidth, marginBottom:16 };
}
