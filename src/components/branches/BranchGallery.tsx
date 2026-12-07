import Image from 'next/image';

import {Link} from '@/i18n/navigation';
import {getCategoryMatchers} from '@/lib/constants/categories';
import {getAllGalleryItems} from '@/lib/services/gallery';

/** Branch slug → gallery category slug (only where they differ / exist). */
const BRANCH_TO_GALLERY: Record<string, string> = {
  taekwondo: 'taekwondo',
  'boks-kick-boks': 'boks-kick-boks',
  'geleneksel-okculuk': 'okculuk',
  'cocuk-jimnastigi': 'jimnastik',
  'reformer-pilates': 'reformer-pilates'
};

const MAX_PHOTOS = 8;

/** Photos per row (sm+): fill the row for 1–3 photos, 4 per row otherwise. */
const COLS: Record<number, string> = {
  1: 'sm:grid-cols-1 sm:max-w-xs',
  2: 'sm:grid-cols-2 sm:max-w-md',
  3: 'sm:grid-cols-3 sm:max-w-3xl',
  4: 'sm:grid-cols-4'
};

/**
 * Photos of one branch, taken from the same gallery table that /galeri
 * uses. Renders nothing when the branch has no photos (e.g. Kort Tenisi).
 */
export async function BranchGallery({
  branchSlug,
  locale,
  title,
  allLabel
}: {
  branchSlug: string;
  locale: string;
  title: string;
  allLabel: string;
}) {
  const category = BRANCH_TO_GALLERY[branchSlug];
  if (!category) return null;

  const matchers = new Set(getCategoryMatchers(category));
  const photos = (await getAllGalleryItems(locale))
    .filter((it) => matchers.has(it.category) && it.src)
    .slice(0, MAX_PHOTOS);
  if (photos.length === 0) return null;

  return (
    <div className="mx-auto max-w-6xl px-4 pb-12 sm:px-6 sm:pb-16 lg:px-8">
      <h2 className="font-heading text-2xl tracking-wider text-brand-black dark:text-white">
        {title}
      </h2>
      <div
        className={`mt-4 grid grid-cols-2 gap-3 sm:gap-4 ${COLS[Math.min(photos.length, 4)]}`}
      >
        {photos.map((p) => (
          <div
            key={p.id}
            className="relative aspect-square overflow-hidden rounded-2xl border-2 border-brand-border bg-zinc-200 dark:bg-zinc-800"
          >
            <Image
              src={p.src as string}
              alt={p.title || ''}
              fill
              loading="lazy"
              sizes="(max-width: 640px) 50vw, 280px"
              className="object-cover object-center"
            />
          </div>
        ))}
      </div>
      <Link
        href="/galeri"
        className="mt-4 inline-block text-sm font-semibold text-brand-gray transition-colors hover:text-brand-black dark:hover:text-white"
      >
        {allLabel} →
      </Link>
    </div>
  );
}
