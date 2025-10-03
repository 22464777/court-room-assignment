'use client';
import { useEffect, useState } from 'react';

export default function OutputsPage() {
  const [rows, setRows] = useState([]);
  const [loading, setLoading] = useState(true);
  const [err, setErr] = useState('');

  async function load() {
    try {
      setLoading(true);
      setErr('');
      const res = await fetch('/api/outputs', { cache: 'no-store' });
      if (!res.ok) throw new Error('Failed to load outputs');
      const data = await res.json();
      setRows(data);
    } catch (e) {
      setErr(e.message || 'Error');
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => { load(); }, []);

  function pageUrl(id) {
    return `/api/pages/${id}`;
  }

  async function copyLink(id) {
    const url = pageUrl(id);
    try {
      if (window.isSecureContext && navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(url);
      } else {
        const ta = document.createElement('textarea');
        ta.value = url;
        ta.setAttribute('readonly', '');
        ta.style.position = 'fixed';
        ta.style.top = '-1000px';
        document.body.appendChild(ta);
        ta.focus(); ta.select();
        document.execCommand('copy');
        document.body.removeChild(ta);
      }
      alert('Link copied: ' + url);
    } catch {
      alert('Copy failed. Manually copy: ' + url);
    }
  }

  async function del(id) {
    if (!confirm('Delete this saved output?')) return;
    await fetch(`/api/outputs/${id}`, { method: 'DELETE' });
    load();
  }

  return (
    <main style={{ padding: 24 }}>
      <h1 style={{ marginTop: 0 }}>Saved Outputs</h1>

      <div style={{ marginBottom: 12 }}>
        <button onClick={load} style={btn}>Refresh</button>
      </div>

      {loading && <p>Loading…</p>}
      {err && <p style={{ color: 'crimson' }}>{err}</p>}

      {!loading && rows.length === 0 && <p>No saved outputs yet.</p>}

      {rows.length > 0 && (
        <table style={{ borderCollapse: 'collapse', width: '100%', maxWidth: 900 }}>
          <thead>
            <tr>
              <th style={th}>Created</th>
              <th style={th}>Scenario</th>
              <th style={th}>Actions</th>
            </tr>
          </thead>
          <tbody>
            {rows.map(r => (
              <tr key={r.id}>
                <td style={td}>{new Date(r.createdAt).toLocaleString()}</td>
                <td style={td}>{r.scenario}</td>
                <td style={td}>
                  <a href={pageUrl(r.id)} target="_blank" rel="noreferrer" style={{ marginRight: 8 }}>Open</a>
                  <button onClick={() => copyLink(r.id)} style={{ ...btn, marginRight: 6 }}>Copy Link</button>
                  <button onClick={() => del(r.id)} style={btn}>Delete</button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </main>
  );
}

const th = { textAlign: 'left', borderBottom: '1px solid #ddd', padding: '8px 6px' };
const td = { borderBottom: '1px solid #f1f1f1', padding: '8px 6px' };
const btn = { padding: '6px 10px', border: '1px solid #888', borderRadius: 8, background: '#fff', cursor: 'pointer' };
