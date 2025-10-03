'use client';
import { useEffect, useState } from 'react';

function buildHtml(note) {
  return `<!doctype html><html><head><meta charset="utf-8"><title>Court Room Widget</title></head>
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
      btn.addEventListener('click', function(){ clicks++; msg.textContent = 'Clicked ' + clicks + ' time' + (clicks===1?'':'s'); });
      btn.setAttribute('aria-pressed','false');
      btn.addEventListener('mousedown', function(){ btn.setAttribute('aria-pressed','true'); });
      btn.addEventListener('mouseup', function(){ btn.setAttribute('aria-pressed','false'); });
    })();
  </script>
</body></html>`;
}

const examples = [
  { id:'ex1', note:'Hello from Example 1' },
  { id:'ex2', note:'Login fix required' },
  { id:'ex3', note:'Security: validate input' },
];

export default function TestsPage() {
  const [results, setResults] = useState([]);

  useEffect(() => {
    (async () => {
      const out = [];
      for (const ex of examples) {
        // mount iframe
        const html = buildHtml(ex.note);
        const blob = new Blob([html], { type: 'text/html' });
        const url = URL.createObjectURL(blob);
        const iframe = document.createElement('iframe');
        iframe.style.width = '0'; iframe.style.height = '0'; iframe.style.border = '0';
        document.body.appendChild(iframe);
        iframe.src = url;

        await new Promise(res => iframe.onload = res);

        // Tests:
        const doc = iframe.contentDocument;
        const hasTitle = doc.querySelector('h1')?.textContent.includes('Court Room Widget');
        const hasNote  = doc.getElementById('msg')?.textContent.includes(ex.note);

        const btn = doc.getElementById('btn');
        btn.click(); // simulate one click
        const clickedOnce = doc.getElementById('msg')?.textContent.includes('Clicked 1 time');

        out.push({ example: ex.id, tests: [
          { name: 'Has title + note', pass: !!(hasTitle && hasNote) },
          { name: 'Click increments counter', pass: !!clickedOnce },
        ]});

        URL.revokeObjectURL(url);
        iframe.remove();
      }
      setResults(out);
    })();
  }, []);

  return (
    <main style={{ padding: 24 }}>
      <h1 style={{ marginTop: 0 }}>Generator Tests</h1>
      <p>Running 2 tests for each of 3 generated examples.</p>

      {results.map(r => (
        <div key={r.example} style={{ border:'1px solid #eee', padding:12, borderRadius:8, marginBottom:12 }}>
          <h3 style={{ marginTop:0 }}>Example: {r.example}</h3>
          <ul>
            {r.tests.map(t => (
              <li key={t.name}>
                {t.pass ? '✅' : '❌'} {t.name}
              </li>
            ))}
          </ul>
        </div>
      ))}
    </main>
  );
}
