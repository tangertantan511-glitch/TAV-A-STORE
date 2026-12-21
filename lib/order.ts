import { normalizePhone } from './validate';
export function buildPayload(b: any, dry = false) {
  if (!b || !Array.isArray(b.items) || !b.items.length || b.items.length > 30) return { error: 'Panier invalide' };
  const items = b.items.map((i: any) => ({ variant_id: String(i.variant_id), qty: Math.min(20, Math.max(1, parseInt(i.qty) || 1)) }));
  if (dry) return { payload: { city: String(b.city || ''), code: String(b.code || '').slice(0, 40), items, dry_run: 'true' } };
  const phone = normalizePhone(b.phone);
  if (!phone) return { error: 'Numéro invalide / رقم غير صالح' };
  for (const k of ['name', 'city', 'address']) if (!String(b[k] || '').trim()) return { error: 'Champs requis' };
  return { payload: { name: String(b.name).slice(0, 120), phone, email: String(b.email || '').slice(0, 200), city: String(b.city), address: String(b.address).slice(0, 500), notes: String(b.notes || '').slice(0, 500), code: String(b.code || '').slice(0, 40), locale: b.locale === 'ar' ? 'ar' : 'fr', items } };
}
export const rpcError = (m: string) => m.includes('out_of_stock') ? 'Stock insuffisant / المخزون غير كافٍ' : m.includes('unknown_city') ? 'Ville non desservie / مدينة غير مخدومة' : 'Erreur serveur';
