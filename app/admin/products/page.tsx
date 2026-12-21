
'use client';

import { useEffect, useState } from 'react';
import { sb } from '@/lib/adminClient';

const arr = (s: string) =>
  (s || '').split(',').map((x) => x.trim()).filter(Boolean);

const blank = () => ({
  slug: '',
  name_fr: '',
  name_ar: '',
  description_fr: '',
  description_ar: '',
  gender: 'unisex',
  family: '',
  concentration: '',
  collection: '',
  category: '',
  longevity: '',
  projection: '',
  intensity: '',
  day_night: '',
  se: '',
  oc: '',
  fb: '',
  nt: '',
  nh: '',
  nb: '',
  featured: false,
  best_seller: false,
  is_new: false,
  is_gift_set: false,
  is_demo: false,
  active: true,
  variants: [
    {
      volume_ml: 50,
      price_mad: 0,
      compare_at_mad: '',
      stock: 0,
      sku: ''
    }
  ],
  product_images: [] as any[]
});

export default function Products() {
  const [list, setList] = useState<any[]>([]);
  const [cats, setCats] = useState<any[]>([]);
  const [e, setE] = useState<any>(null);
  const [orig, setOrig] = useState<any>({ v: [], i: [] });
  const [msg, setMsg] = useState('');

  const load = async () => {
    const { data, error } = await sb
      .from('products')
      .select('*, variants(*), product_images(*)')
      .order('created_at', { ascending: false });

    if (error) {
      setMsg(error.message);
      return;
    }

    setList(data || []);

    const { data: categories } = await sb
      .from('categories')
      .select('*')
      .order('position');

    setCats(categories || []);
  };

  useEffect(() => {
    load();
  }, []);

  const edit = (p: any) => {
    setOrig({
      v: p.variants.map((x: any) => x.id),
      i: p.product_images.map((x: any) => x.id)
    });

    setE({
      ...p,
      nt: (p.notes_top || []).join(', '),
      nh: (p.notes_heart || []).join(', '),
      nb: (p.notes_base || []).join(', '),
      se: (p.seasons || []).join(', '),
      oc: (p.occasions || []).join(', '),
      fb: (p.fbt || []).join(', '),
      category: p.category || '',
      day_night: p.day_night || '',
      intensity: p.intensity || ''
    });

    setMsg('');
  };

  const f = (k: string) => (ev: any) => {
    setE({
      ...e,
      [k]:
        ev.target.type === 'checkbox'
          ? ev.target.checked
          : ev.target.value
    });
  };

  const fv = (i: number, k: string, v: any) => {
    setE({
      ...e,
      variants: e.variants.map((x: any, j: number) =>
        j === i ? { ...x, [k]: v } : x
      )
    });
  };
  async function upload(ev: any) {
    try {
      const out = [...e.product_images];

      for (const file of ev.target.files) {
        const path = (e.slug || 'new') + '/' + Date.now() + '-' + file.name.replace(/[^\w.-]/g, '_');

        const { error } = await sb.storage
          .from('products')
          .upload(path, file);

        if (error) throw error;

        const url = sb.storage
          .from('products')
          .getPublicUrl(path).data.publicUrl;

        out.push({
          url,
          position: out.length
        });
      }

      setE({ ...e, product_images: out });
      setMsg('');
    } catch (error: any) {
      setMsg(error.message || 'Erreur lors du téléchargement de la photo.');
    }
  }

  async function save() {
    try {
      setMsg('Enregistrement en cours...');

      const {
        variants,
        product_images,
        nt,
        nh,
        nb,
        se,
        oc,
        fb,
        id,
        created_at,
        ...rest
      } = e;

      if (!rest.slug || !rest.name_fr || !rest.name_ar) {
        setMsg('Veuillez remplir le slug et les deux noms.');
        return;
      }

      if (!variants.length) {
        setMsg('Ajoutez au moins un volume.');
        return;
      }

      const body = {
        ...rest,
        category: rest.category || null,
        day_night: rest.day_night || null,
        intensity: rest.intensity || null,
        notes_top: arr(nt),
        notes_heart: arr(nh),
        notes_base: arr(nb),
        seasons: arr(se),
        occasions: arr(oc),
        fbt: arr(fb)
      };

      let pid = id;

      if (pid) {
        const { error } = await sb
          .from('products')
          .update(body)
          .eq('id', pid);

        if (error) throw error;
      } else {
        const { data, error } = await sb
          .from('products')
          .insert(body)
          .select()
          .single();

        if (error) throw error;
        pid = data.id;
      }

      for (const v of variants) {
        const row = {
          product_id: pid,
          volume_ml: Number(v.volume_ml),
          price_mad: Number(v.price_mad),
          compare_at_mad:
            v.compare_at_mad === '' || v.compare_at_mad == null
              ? null
              : Number(v.compare_at_mad),
          stock: Number(v.stock),
          sku: v.sku || null
        };

        const result = v.id
          ? await sb.from('variants').update(row).eq('id', v.id)
          : await sb.from('variants').insert(row);

        if (result.error) throw result.error;
      }

      for (const vid of orig.v.filter(
        (x: string) => !variants.some((v: any) => v.id === x)
      )) {
        const { error } = await sb
          .from('variants')
          .delete()
          .eq('id', vid);

        if (error) {
          throw new Error(
            'Variante déjà commandée : mettez son stock à 0 au lieu de la supprimer.'
          );
        }
      }

      for (let n = 0; n < product_images.length; n++) {
        const im = product_images[n];

        if (im.id) {
          const { error } = await sb
            .from('product_images')
            .update({ position: n })
            .eq('id', im.id);

          if (error) throw error;
        } else {
          const { error } = await sb
            .from('product_images')
            .insert({
              product_id: pid,
              url: im.url,
              position: n
            });

          if (error) throw error;
        }
      }

      for (const iid of orig.i.filter(
        (x: string) => !product_images.some((i: any) => i.id === x)
      )) {
        const { error } = await sb
          .from('product_images')
          .delete()
          .eq('id', iid);

        if (error) throw error;
      }

      setMsg('Produit enregistré avec succès.');
      await load();
      setE(null);

    } catch (error: any) {
      setMsg(error?.message || 'Erreur inconnue lors de l’enregistrement.');
    }
  }

  async function del(p: any) {
    if (!confirm('Supprimer ' + p.name_fr + ' ?')) return;

    const { error } = await sb
      .from('products')
      .delete()
      .eq('id', p.id);

    if (error) {
      alert('Impossible (produit déjà commandé). Désactivez-le à la place.');
    }

    load();
  }

  const T = ([k, l, ph]: any) => (
    <div key={k}>
      <label>{l}</label>
      <input
        value={e[k] || ''}
        placeholder={ph}
        onChange={f(k)}
      />
    </div>
  );

  if (e) {
    return (
      <div style={{ maxWidth: 780 }}>
        <h1 className="serif" style={{ fontSize: 36 }}>
          {e.id ? 'Modifier' : 'Nouveau'} produit
        </h1>

        <div className="two" style={{ margin: '16px 0' }}>
          {[
            ['slug', 'Slug (URL)', 'ex. noir-oud'],
            ['name_fr', 'Nom FR'],
            ['name_ar', 'Nom AR'],
            ['family', 'Famille olfactive', 'Fresh, Woody, Floral, Oriental, Amber, Citrus, Musky ou Sweet'],
            ['concentration', 'Concentration', 'ex. Eau de parfum'],
            ['collection', 'Collection'],
            ['longevity', 'Tenue (si vérifiée)'],
            ['projection', 'Sillage (si vérifié)'],
            ['se', 'Saisons', 'spring, summer, autumn, winter'],
            ['oc', 'Occasions', 'daily, work, evening, special'],
            ['fb', 'Souvent achetés avec (slugs)', 'slug-1, slug-2'],
            ['nt', 'Notes de tête (virgules)'],
            ['nh', 'Notes de cœur'],
            ['nb', 'Notes de fond']
          ].map(T as any)}

          <div>
            <label>Genre</label>
            <select value={e.gender} onChange={f('gender')}>
              <option value="men">Homme</option>
              <option value="women">Femme</option>
              <option value="unisex">Mixte</option>
            </select>
          </div>

          <div>
            <label>Catégorie</label>
            <select value={e.category} onChange={f('category')}>
              <option value="">--</option>
              {cats.map((c) => (
                <option key={c.slug} value={c.slug}>
                  {c.name_fr}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label>Intensité</label>
            <select value={e.intensity} onChange={f('intensity')}>
              <option value="">--</option>
              <option value="light">Légère</option>
              <option value="moderate">Modérée</option>
              <option value="intense">Intense</option>
            </select>
          </div>

          <div>
            <label>Jour / nuit</label>
            <select value={e.day_night} onChange={f('day_night')}>
              <option value="">--</option>
              <option value="day">Jour</option>
              <option value="night">Nuit</option>
              <option value="both">Jour et nuit</option>
            </select>
          </div>
        </div>

        <div className="row">
          <label>Description FR</label>
          <textarea
            rows={3}
            value={e.description_fr || ''}
            onChange={f('description_fr')}
          />
        </div>

        <div className="row">
          <label>Description AR</label>
          <textarea
            rows={3}
            dir="rtl"
            value={e.description_ar || ''}
            onChange={f('description_ar')}
          />
        </div>

        <div style={{
          display: 'flex',
          gap: 16,
          flexWrap: 'wrap',
          marginBottom: 16
        }}>
          {[
            ['featured', 'En vedette'],
            ['best_seller', 'Meilleure vente'],
            ['is_new', 'Nouveauté'],
            ['is_gift_set', 'Coffret cadeau'],
            ['is_demo', 'Produit de démo'],
            ['active', 'Actif']
          ].map(([k, l]) => (
            <label key={k}>
              <input
                type="checkbox"
                style={{ width: 'auto', minHeight: 0 }}
                checked={!!e[k]}
                onChange={f(k)}
              />
              {' '}{l}
            </label>
          ))}
        </div>

        <h2 className="serif">Volumes et prix (MAD)</h2>

        {e.variants.map((v: any, i: number) => (
          <div key={i} className="two" style={{ marginBottom: 8 }}>
            {[
              ['volume_ml', 'ml'],
              ['price_mad', 'Prix'],
              ['compare_at_mad', 'Prix barré'],
              ['stock', 'Stock'],
              ['sku', 'SKU']
            ].map(([k, l]) => (
              <input
                key={k}
                placeholder={l}
                aria-label={l}
                value={v[k] ?? ''}
                onChange={(x) => fv(i, k, x.target.value)}
              />
            ))}

            <button
              type="button"
              className="btn o"
              onClick={() =>
                setE({
                  ...e,
                  variants: e.variants.filter(
                    (_: any, j: number) => j !== i
                  )
                })
              }
            >
              Retirer
            </button>
          </div>
        ))}

        <button
          type="button"
          className="btn o"
          onClick={() =>
            setE({
              ...e,
              variants: [
                ...e.variants,
                {
                  volume_ml: 100,
                  price_mad: 0,
                  compare_at_mad: '',
                  stock: 0,
                  sku: ''
                }
              ]
            })
          }
        >
          + Volume
        </button>

        <h2 className="serif">Photos (la première est l'image principale)</h2>

        <input
          type="file"
          accept="image/*"
          multiple
          onChange={upload}
          aria-label="Photos"
        />

        <div style={{
          display: 'flex',
          gap: 8,
          flexWrap: 'wrap',
          marginTop: 12
        }}>
          {e.product_images.map((im: any, i: number) => (
            <div key={i}>
              <img
                src={im.url}
                alt=""
                style={{
                  width: 90,
                  aspectRatio: '3/4',
                  objectFit: 'cover',
                  display: 'block'
                }}
              />
              <button
                type="button"
                className="btn o"
                style={{
                  minHeight: 32,
                  padding: '4px 8px',
                  width: '100%'
                }}
                onClick={() =>
                  setE({
                    ...e,
                    product_images: e.product_images.filter(
                      (_: any, j: number) => j !== i
                    )
                  })
                }
              >
                ×
              </button>
            </div>
          ))}
        </div>

        {msg && <p className="err">{msg}</p>}

        <div style={{
          display: 'flex',
          gap: 8,
          marginTop: 24
        }}>
          <button
            type="button"
            className="btn"
            onClick={save}
          >
            Enregistrer
          </button>

          <button
            type="button"
            className="btn o"
            onClick={() => setE(null)}
          >
            Annuler
          </button>
        </div>
      </div>
    );
  }

  return (
    <div>
      <div style={{
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center'
      }}>
        <h1 className="serif" style={{ fontSize: 40 }}>
          Produits
        </h1>

        <button
          type="button"
          className="btn"
          onClick={() => {
            setOrig({ v: [], i: [] });
            setE(blank());
            setMsg('');
          }}
        >
          + Nouveau
        </button>
      </div>

      <div className="scroll">
        <table>
          <thead>
            <tr>
              <th>Nom</th>
              <th>Famille</th>
              <th>Stock</th>
              <th>Actif</th>
              <th />
            </tr>
          </thead>

          <tbody>
            {list.map((p) => (
              <tr key={p.id}>
                <td>
                  {p.name_fr}{p.is_demo ? ' (démo)' : ''}
                </td>
                <td>{p.family}</td>
                <td>
                  {p.variants.reduce(
                    (n: number, v: any) => n + v.stock,
                    0
                  )}
                </td>
                <td>{p.active ? 'oui' : 'non'}</td>
                <td>
                  <button
                    type="button"
                    className="btn o"
                    style={{
                      minHeight: 36,
                      padding: '6px 14px'
                    }}
                    onClick={() => edit(p)}
                  >
                    Modifier
                  </button>

                  {' '}

                  <button
                    type="button"
                    className="btn o"
                    style={{
                      minHeight: 36,
                      padding: '6px 14px'
                    }}
                    onClick={() => del(p)}
                  >
                    Supprimer
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
