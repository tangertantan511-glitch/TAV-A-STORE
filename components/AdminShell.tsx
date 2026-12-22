
'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { sb } from '@/lib/adminClient';

export default function AdminShell({
  children,
}: {
  children: React.ReactNode;
}) {
  const [st, setSt] = useState('loading');
  const [err, setErr] = useState('');

  async function check(s: any) {
    if (!s) {
      setSt('login');
      return;
    }

    const { data, error } = await sb
      .from('profiles')
      .select('is_admin')
      .eq('id', s.user.id)
      .maybeSingle();

    if (error) {
      setErr(error.message);
      setSt('error');
      return;
    }

    setSt(data?.is_admin === true ? 'ok' : 'denied');
  }

  useEffect(() => {
    let active = true;
    let timer: ReturnType<typeof setTimeout>;

    const { data } = sb.auth.onAuthStateChange(
      (_event, session) => {
        timer = setTimeout(() => {
          if (active) {
            check(session).catch((error) => {
              if (!active) return;
              setErr(error.message || 'Erreur de connexion.');
              setSt('error');
            });
          }
        }, 0);
      }
    );

    sb.auth.getSession()
      .then(({ data: sessionData, error }) => {
        if (!active) return;

        if (error) {
          setErr(error.message);
          setSt('error');
          return;
        }

        return check(sessionData.session);
      })
      .catch((error) => {
        if (!active) return;
        setErr(error.message || 'Erreur de connexion.');
        setSt('error');
      });

    return () => {
      active = false;
      clearTimeout(timer);
      data.subscription.unsubscribe();
    };
  }, []);

  async function login(e: any) {
    e.preventDefault();
    const f = new FormData(e.target);

    const { error } = await sb.auth.signInWithPassword({
      email: String(f.get('e')),
      password: String(f.get('p')),
    });

    setErr(error ? error.message : '');
  }

  if (st === 'loading') {
    return <p style={{ padding: 32 }}>Chargement…</p>;
  }

  if (st === 'login') {
    return (
      <form
        onSubmit={login}
        style={{
          maxWidth: 360,
          margin: '80px auto',
          padding: 16,
        }}
      >
        <h1
          className="serif"
          style={{ fontSize: 36, marginBottom: 24 }}
        >
          TAVÉA · Admin
        </h1>

        <div className="row">
          <label htmlFor="e">E-mail</label>
          <input id="e" name="e" type="email" required />
        </div>

        <div className="row">
          <label htmlFor="p">Mot de passe</label>
          <input id="p" name="p" type="password" required />
        </div>

        {err && <p className="err">{err}</p>}

        <button className="btn" style={{ width: '100%' }}>
          Connexion
        </button>
      </form>
    );
  }

  if (st === 'error') {
    return (
      <div style={{ padding: 32 }}>
        <h2>Erreur de vérification</h2>
        <p className="err">{err}</p>
        <button
          className="btn o"
          onClick={() => sb.auth.signOut()}
        >
          Déconnexion
        </button>
      </div>
    );
  }

  if (st === 'denied') {
    return (
      <div style={{ padding: 32 }}>
        <p>
          Accès refusé : ce compte n'est pas administrateur.
        </p>
        <button
          className="btn o"
          onClick={() => sb.auth.signOut()}
        >
          Déconnexion
        </button>
      </div>
    );
  }

  return (
    <div>
      <nav className="adm-nav">
        <b className="serif" style={{ fontSize: 22 }}>
          TAVÉA
        </b>

        {[
          ['/admin', 'Analyses'],
          ['/admin/products', 'Produits'],
          ['/admin/orders', 'Commandes'],
          ['/admin/customers', 'Clients'],
          ['/admin/marketing', 'Marketing'],
        ].map(([h, n]) => (
          <Link key={h} href={h}>
            {n}
          </Link>
        ))}

        <button
          className="btn o"
          style={{
            minHeight: 36,
            padding: '6px 14px',
            marginInlineStart: 'auto',
          }}
          onClick={() => sb.auth.signOut()}
        >
          Quitter
        </button>
      </nav>

      <div style={{ padding: 24 }}>{children}</div>
    </div>
  );
}
