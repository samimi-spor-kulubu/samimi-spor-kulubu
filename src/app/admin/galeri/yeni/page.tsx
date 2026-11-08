import Link from 'next/link';

import {createGalleryItem} from '../actions';
import {GalleryForm} from '../GalleryForm';

export default function GaleriYeniPage() {
  return (
    <div className="space-y-6">
      <div>
        <Link
          href="/admin/galeri"
          className="inline-flex items-center gap-1 text-sm font-semibold text-brand-amber transition-colors hover:text-brand-black"
        >
          ← Geri
        </Link>
      </div>

      <header>
        <h1 className="font-heading text-3xl tracking-wider text-brand-black sm:text-4xl">
          YENİ FOTOĞRAF / VİDEO
        </h1>
        <p className="mt-2 text-sm text-brand-gray">
          Fotoğraf için görsel seç (en fazla 5 MB), video için YouTube linkini yapıştır. Sonra kategori belirle.
        </p>
      </header>

      <GalleryForm action={createGalleryItem} submitLabel="Kaydet" photoRequired />
    </div>
  );
}
