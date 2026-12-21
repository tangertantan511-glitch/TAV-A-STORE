
'use client';

import { useEffect, useState } from 'react';
import { sb, fmt } from '@/lib/adminClient';

export default function Customers() {
  const [c, setC] = useState<any[]>([]);

  useEffect(() => {
    sb.from('orders')
      .select('*')
      .order('created_at', { ascending: false })
      .limit(3000)
      .then(({ data }) => {
        const m: any = {};

        (data || []).forEach((x) => {
          const k = x.phone;

          m[k] ||= {
            phone: k,
            name: x.customer_name,
            email: x.email,
            city: x.city,
            orders: [],
            total: 0,
          };

          m[k].orders.push(x);

          if (x.status !== 'cancelled') {
            m[k].total += Number(x.total);
          }
        });

        setC(Object.values(m));
      });
  }, []);

  return (
    <div>
      <h1
        className="serif"
        style={{ fontSize: 40, marginBottom: 16 }}
      >
        Clients
      </h1>

      {c.map((x) => (
        <details
          key={x.phone}
          style={{
            borderBottom: '1px solid var(--stone)',
            padding: '10px 0',
          }}
        >
          <summary style={{ cursor: 'pointer' }}>
            {x.name} {x.phone} • {x.city} • {x.orders.length} cmd • {fmt(x.total)}
          </summary>

          <p className="mut">{x.email}</p>

          <ul>
            {x.orders.map((o: any) => (
              <li key={o.id}>
                {o.number} - {o.created_at.slice(0, 10)} - {o.status} - {fmt(o.total)}
              </li>
            ))}
          </ul>
        </details>
      ))}
    </div>
  );
}
