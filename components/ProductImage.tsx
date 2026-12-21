import Image from 'next/image'; import Bottle from './Bottle';
export default function ProductImage({ url, alt, slug, family, priority, sizes }: any) {
  return <div className="ph">{url ? <Image className="im" src={url} alt={alt} fill sizes={sizes || '(max-width:600px) 50vw, 25vw'} priority={priority} style={{ objectFit: 'cover' }} /> : <div className="im" style={{ height: '100%' }}><Bottle slug={slug} family={family} alt={alt} /></div>}</div>;
}
