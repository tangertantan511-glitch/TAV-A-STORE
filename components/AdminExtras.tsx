'use client';
import { useEffect, useState } from 'react'; import { sb } from '@/lib/adminClient';
export function HeroEditor() {
  const [v, setV] = useState<any>({}); const [m, setM] = useState('');
  useEffect(() => { sb.from('settings').select('value').eq('key', 'hero').maybeSingle().then(({ data }) => setV(data?.value || {})); }, []);
  async function up(e: any) { const file = e.target.files[0]; if (!file) return; const path = `hero/${Date.now()}-${file.name.replace(/[^\w.\-]/g, '_')}`; const { error } = await sb.storage.from('products').upload(path, file); if (error) return setM(error.message); setV({ ...v, image: sb.storage.from('products').getPublicUrl(path).data.publicUrl }); }
  async function save() { const { error } = await sb.from('settings').upsert({ key: 'hero', value: v }); setM(error ? error.message : 'Enregistré'); }
  return (<div style={{ marginBottom: 20 }}><h3 style={{ margin: '8px 0' }}>Bannière principale (accueil)</h3><div className="two"><div><label>Titre FR</label><textarea rows={2} value={v.fr || ''} onChange={(e) => setV({ ...v, fr: e.target.value })} /></div><div><label>Titre AR</label><textarea rows={2} dir="rtl" value={v.ar || ''} onChange={(e) => setV({ ...v, ar: e.target.value })} /></div></div>
    <input type="file" accept="image/*" onChange={up} style={{ marginTop: 8 }} aria-label="Image" />{v.image && <img src={v.image} alt="" style={{ width: 120, display: 'block', marginTop: 8 }} />}<button className="btn o" style={{ marginTop: 8, minHeight: 40 }} onClick={save}>Enregistrer</button> {m}</div>);
}
export function Categories() {
  const [c, setC] = useState<any[]>([]); const [n, setN] = useState<any>({ slug: '', name_fr: '', name_ar: '' });
  const load = async () => setC((await sb.from('categories').select('*').order('position')).data || []); useEffect(() => { load(); }, []);
  return (<div><h2 className="serif">Catégories</h2>{c.map((x) => <div key={x.slug} style={{ display: 'flex', gap: 8, padding: '6px 0' }}><span style={{ flex: 1 }}>{x.slug} — {x.name_fr} / {x.name_ar}</span><button className="btn o" style={{ minHeight: 36, padding: '4px 12px' }} onClick={async () => { await sb.from('categories').delete().eq('slug', x.slug); load(); }}>×</button></div>)}
    <div className="two"><input placeholder="slug (ex. coffrets)" value={n.slug} onChange={(e) => setN({ ...n, slug: e.target.value.toLowerCase().replace(/[^a-z0-9-]/g, '-') })} /><input placeholder="Nom FR" value={n.name_fr} onChange={(e) => setN({ ...n, name_fr: e.target.value })} /><input placeholder="Nom AR" dir="rtl" value={n.name_ar} onChange={(e) => setN({ ...n, name_ar: e.target.value })} /><button className="btn" onClick={async () => { if (n.slug && n.name_fr) { await sb.from('categories').insert({ ...n, position: c.length + 1 }); setN({ slug: '', name_fr: '', name_ar: '' }); load(); } }}>Ajouter</button></div></div>);
}
export function Alerts() {
  const [a, setA] = useState<any[]>([]); const load = async () => setA((await sb.from('stock_alerts').select('*, variants(volume_ml, products(name_fr))').order('created_at', { ascending: false }).limit(100)).data || []); useEffect(() => { load(); }, []);
  return (<div><h2 className="serif">Alertes retour en stock</h2>{!a.length && <p className="mut">Aucune demande.</p>}{a.map((x) => <p key={x.id} style={{ padding: '4px 0' }}>{x.contact} — {x.variants?.products?.name_fr} {x.variants?.volume_ml} ml <button className="btn o" style={{ minHeight: 32, padding: '2px 10px' }} onClick={async () => { await sb.from('stock_alerts').delete().eq('id', x.id); load(); }}>✓</button></p>)}</div>);
}
