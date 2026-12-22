'use client';

import { useState } from 'react';

export default function Newsletter({ tx }: any) {
  const [e, setE] = useState('');
  const [s, setS] = useState('');

  async function go(ev: any) {
    ev.preventDefault();

    const r = await fetch('/api/subscribe', {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ email: e }),
    });

    setS(r.ok ? tx.subscribed : tx.subscribeErr);
    if (r.ok) setE('');
  }

  return (
    <form
      onSubmit={go}
      style={{
        display: 'flex',
        gap: 0,
        justifyContent: 'center',
        flexWrap: 'wrap',
      }}
    >
      <label
        htmlFor="nl"
        style={{
          position: 'absolute',
          width: 1,
          height: 1,
          padding: 0,
          margin: -1,
          overflow: 'hidden',
          clip: 'rect(0, 0, 0, 0)',
          whiteSpace: 'nowrap',
          border: 0,
        }}
      >
        {tx.email}
      </label>

      <input
        id="nl"
        type="email"
        required
        value={e}
        onChange={(x) => setE(x.target.value)}
        placeholder="email@…"
        style={{
          maxWidth: 320,
          borderColor: 'var(--ivory)',
          color: 'var(--ivory)',
        }}
      />

      <button
        className="btn"
        style={{
          background: 'var(--ivory)',
          color: 'var(--night)',
          borderColor: 'var(--ivory)',
        }}
      >
        {tx.subscribe}
      </button>

      {s && (
        <p role="status" style={{ width: '100%', marginTop: 12, fontSize: 14 }}>
          {s}
        </p>
      )}
    </form>
  );
}