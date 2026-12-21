import { waLink } from './config';
// Message is written in French for the business owner, whatever language the customer browses in.
export function orderMessage(o: any) {
  const m = (n: any) => `${Number(n)} MAD`;
  const L = [
    'Bonjour TAVÉA, voici ma commande :', `Réf : ${o.number}`, `Nom : ${o.customer.name}`, `Téléphone : ${o.customer.phone}`, `Ville : ${o.customer.city}`, `Adresse : ${o.customer.address}`, '', 'Produits :',
    ...o.lines.map((l: any) => `- ${l.qty} × ${l.name} ${l.volume} ml × ${m(l.price)} = ${m(l.price * l.qty)}`), '',
    `Sous-total : ${m(o.subtotal)}`, ...(+o.discount > 0 ? [`Remise : -${m(o.discount)}`] : []), `Livraison : ${+o.delivery === 0 ? 'Offerte' : m(o.delivery)}`, `Total : ${m(o.total)}`, 'Paiement : à la livraison (espèces)',
    ...(o.customer.notes ? ['', `Notes : ${o.customer.notes}`] : []),
  ];
  return waLink(L.join('\n'));
}
