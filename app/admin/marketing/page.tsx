'use client';
import { useEffect, useState } from 'react'; import { sb } from '@/lib/adminClient'; import { HeroEditor, Categories, Alerts } from '@/components/AdminExtras';
function Setting({ k, title, fields }: { k: string; title: string; fields: [string, string][] }) {
  const [v, setV] = useState<any>({}); const [m, setM] = useState('');
  useEffect(() => { sb.from('settings').select('value').eq('key', k).maybeSingle().then(({ data }) => setV(data?.value || {})); }, []);
  async function save() { const { error } = await sb.from('settings').upsert({ key: k, value: v }); setM(error ? error.message : 'Enregistré'); }
  return (<div style={{ marginBottom: 20 }}><h3 style={{ margin: '8px 0' }}>{title}</h3><div className="two">{fields.map(([f, l]) => <div key={f}><label>{l}</label><textarea rows={f.startsWith('long') ? 4 : 1} dir={f.endsWith('ar') ? 'rtl' : undefined} value={v[f] || ''} onChange={(e) => setV({ ...v, [f]: e.target.value })} /></div>)}</div><button className="btn o" style={{ marginTop: 8, minHeight: 40 }} onClick={save}>Enregistrer</button> {m}</div>);
}
export default function Marketing() {
  const [codes, setCodes] = useState<any[]>([]); const [zones, setZones] = useState<any[]>([]); const [subs, setSubs] = useState<any[]>([]); const [revs, setRevs] = useState<any[]>([]); const [nc, setNc] = useState<any>({ code: '', percent: 10, min_subtotal: 0 }); const [nz, setNz] = useState<any>({ city: '', fee_mad: 0 });
  const load = async () => { setCodes((await sb.from('discount_codes').select('*')).data || []); setZones((await sb.from('delivery_zones').select('*').order('city')).data || []); setSubs((await sb.from('subscribers').select('*').order('created_at', { ascending: false })).data || []); setRevs((await sb.from('reviews').select('*, products(name_fr)').order('created_at', { ascending: false }).limit(100)).data || []); };
  useEffect(() => { load(); }, []);
  const csv = () => { const b = new Blob(['email,date\n' + subs.map((s) => `${s.email},${s.created_at}`).join('\n')], { type: 'text/csv' }); const a = document.createElement('a'); a.href = URL.createObjectURL(b); a.download = 'abonnes.csv'; a.click(); };
  const lang: [string, string][] = [['fr', 'Français'], ['ar', 'العربية']];
  return (<div style={{ maxWidth: 900 }}><h1 className="serif" style={{ fontSize: 40 }}>Marketing</h1>
    <h2 className="serif">Contenu du site</h2>
    <Setting k="announcement" title="Barre d'annonce" fields={lang} />
    <HeroEditor />
    <Setting k="banner" title="Bannière promotionnelle (accueil)" fields={[...lang, ['href', 'Lien (ex. /fr/shop?new=1)']]} />
    <Setting k="contact" title="Contact et réseaux" fields={[['phone', 'Téléphone'], ['email', 'E-mail'], ['address', 'Adresse'], ['instagram', 'URL Instagram (https://…)'], ['facebook', 'URL Facebook (https://…)']]} />
    {['shipping', 'returns', 'privacy', 'terms', 'about', 'contact', 'faq'].map((p) => <Setting key={p} k={'page_' + p} title={'Page : ' + p} fields={[['long_fr', 'Texte FR'], ['long_ar', 'Texte AR']]} />)}
    <Categories />
    <Alerts />
    <h2 className="serif">Codes de réduction</h2>
    <div className="scroll"><table><tbody>{codes.map((c) => <tr key={c.code}><td>{c.code}</td><td>-{c.percent}%</td><td>min {c.min_subtotal}</td><td>{c.active ? 'actif' : 'inactif'}</td><td><button className="btn o" style={{ minHeight: 36, padding: '4px 12px' }} onClick={async () => { await sb.from('discount_codes').update({ active: !c.active }).eq('code', c.code); load(); }}>Basculer</button> <button className="btn o" style={{ minHeight: 36, padding: '4px 12px' }} onClick={async () => { await sb.from('discount_codes').delete().eq('code', c.code); load(); }}>×</button></td></tr>)}</tbody></table></div>
    <div className="two" style={{ marginTop: 8 }}><input placeholder="CODE" value={nc.code} onChange={(e) => setNc({ ...nc, code: e.target.value.toUpperCase() })} /><input type="number" placeholder="%" value={nc.percent} onChange={(e) => setNc({ ...nc, percent: +e.target.value })} /><input type="number" placeholder="Min MAD" value={nc.min_subtotal} onChange={(e) => setNc({ ...nc, min_subtotal: +e.target.value })} /><button className="btn" onClick={async () => { if (nc.code) { await sb.from('discount_codes').insert(nc); setNc({ code: '', percent: 10, min_subtotal: 0 }); load(); } }}>Créer</button></div>
    <h2 className="serif">Frais de livraison par ville</h2>
    {zones.map((z) => <div key={z.city} className="two" style={{ marginBottom: 6 }}><span style={{ padding: 14 }}>{z.city}</span><input type="number" defaultValue={z.fee_mad} aria-label="Frais" onBlur={(e) => sb.from('delivery_zones').update({ fee_mad: +e.target.value }).eq('city', z.city)} /><input type="number" placeholder="Gratuit dès (MAD)" defaultValue={z.free_over_mad ?? ''} onBlur={(e) => sb.from('delivery_zones').update({ free_over_mad: e.target.value === '' ? null : +e.target.value }).eq('city', z.city)} /><button className="btn o" onClick={async () => { await sb.from('delivery_zones').delete().eq('city', z.city); load(); }}>×</button></div>)}
    <div className="two"><input placeholder="Nouvelle ville" value={nz.city} onChange={(e) => setNz({ ...nz, city: e.target.value })} /><input type="number" placeholder="Frais" value={nz.fee_mad} onChange={(e) => setNz({ ...nz, fee_mad: +e.target.value })} /><button className="btn" onClick={async () => { if (nz.city) { await sb.from('delivery_zones').insert(nz); setNz({ city: '', fee_mad: 0 }); load(); } }}>Ajouter</button></div>
    <h2 className="serif">Avis clients à modérer</h2>
    {revs.length === 0 && <p className="mut">Aucun avis.</p>}{revs.map((r) => <div key={r.id} style={{ borderBottom: '1px solid var(--stone)', padding: '10px 0' }}><p>{'★'.repeat(r.rating)} {r.author} — {r.products?.name_fr} {r.approved ? '(publié)' : '(en attente)'}</p><p>{r.body}</p><button className="btn o" style={{ minHeight: 36, padding: '4px 12px' }} onClick={async () => { await sb.from('reviews').update({ approved: !r.approved }).eq('id', r.id); load(); }}>{r.approved ? 'Masquer' : 'Publier'}</button> <button className="btn o" style={{ minHeight: 36, padding: '4px 12px' }} onClick={async () => { await sb.from('reviews').delete().eq('id', r.id); load(); }}>Supprimer</button></div>)}
    <h2 className="serif">Abonnés newsletter ({subs.length})</h2><button className="btn o" onClick={csv} disabled={!subs.length}>Exporter CSV</button>
    <ul>{subs.slice(0, 50).map((s) => <li key={s.email}>{s.email}</li>)}</ul></div>);
}
