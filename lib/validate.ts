// Moroccan mobile/landline: 0[5-7]XXXXXXXX or +212[5-7]XXXXXXXX (spaces/dashes ignored)
export function normalizePhone(raw: string) {
  const s = (raw || '').replace(/[\s.\-()]/g, '').replace(/^00212/, '+212');
  const m = s.match(/^(?:\+212|0)([5-7]\d{8})$/);
  return m ? '+212' + m[1] : null;
}
