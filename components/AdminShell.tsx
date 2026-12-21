'use client';
import { useEffect, useState } from 'react'; import Link from 'next/link'; import { sb } from '@/lib/adminClient';
export default function AdminShell({ children }: { children: React.ReactNode }) {
  const [st, setSt] = useState('loading'); const [err, setErr] = useState('');
  async function check(s: any) { if (!s) return setSt('login'); const { data } = await sb.from('profiles').select('is_admin').eq('id', s.user.id).maybeSingle(); setSt(data?.is_admin ? 'ok' : 'denied'); }
  useEffect(() => { sb.auth.getSession().then(({ data }) => check(data.session)); const { data } = sb.auth.onAuthStateChange((_e, s) => check(s)); return () => data.subscription.unsubscribe(); }, []);
  async function login(e: any) { e.preventDefault(); const f = new FormData(e.target); const { error } = await sb.auth.signInWithPassword({ email: String(f.get('e')), password: String(f.get('p')) }); setErr(error ? error.message : ''); }
  if (st === 'loading') return <p style={{ padding: 32 }}>Chargement…</p>;
  if (st === 'login') return (<form onSubmit={login} style={{ maxWidth: 360, margin: '80px auto', padding: 16 }}><h1 className="serif" style={{ fontSize: 36, marginBottom: 24 }}>TAVÉA · Admin</h1>
    <div className="row"><label htmlFor="e">E-mail</label><input id="e" name="e" type="email" required /></div><div className="row"><label htmlFor="p">Mot de passe</label><input id="p" name="p" type="password" required /></div>
    {err && <p className="err">{err}</p>}<button className="btn" style={{ width: '100%' }}>Connexion</button></form>);
  if (st === 'denied') return <div style={{ padding: 32 }}><p>Accès refusé : ce compte n'est pas administrateur.</p><button className="btn o" onClick={() => sb.auth.signOut()}>Déconnexion</button></div>;
  return (<div><nav className="adm-nav"><b className="serif" style={{ fontSize: 22 }}>TAVÉA</b>{[['/admin', 'Analyses'], ['/admin/products', 'Produits'], ['/admin/orders', 'Commandes'], ['/admin/customers', 'Clients'], ['/admin/marketing', 'Marketing']].map(([h, n]) => <Link key={h} href={h}>{n}</Link>)}<button className="btn o" style={{ minHeight: 36, padding: '6px 14px', marginInlineStart: 'auto' }} onClick={() => sb.auth.signOut()}>Quitter</button></nav><div style={{ padding: 24 }}>{children}</div></div>);
}
