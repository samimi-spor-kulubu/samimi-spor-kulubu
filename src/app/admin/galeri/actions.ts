'use server';

import {redirect} from 'next/navigation';
import {revalidatePath} from 'next/cache';

import {createAdminClient} from '@/lib/supabase/admin';
import {slugify} from '@/lib/admin/slugify';
import {
  deleteGalleryImage,
  uploadGalleryImage
} from '@/lib/storage/gallery';
import {parseYouTubeId} from '@/lib/youtube';
import type {GalleryItemInsert} from '@/types/database';

import {GALLERY_CATEGORIES, type GalleryActionState} from './constants';

function readBaseFields(formData: FormData) {
  const get = (k: string) => String(formData.get(k) ?? '').trim();
  return {
    key: get('key'),
    category: get('category'),
    youtube: get('youtube'),
    title_tr: get('title_tr'),
    title_en: get('title_en'),
    order_index: get('order_index'),
    active:
      formData.get('active') === 'on' || formData.get('active') === 'true'
  };
}

function validateBase(
  fields: ReturnType<typeof readBaseFields>
): NonNullable<Extract<GalleryActionState, {status: 'error'}>['errors']> {
  const errors: NonNullable<
    Extract<GalleryActionState, {status: 'error'}>['errors']
  > = {};
  if (!fields.category) errors.category = 'Kategori zorunlu.';
  if (
    fields.category &&
    !GALLERY_CATEGORIES.includes(fields.category as never)
  ) {
    errors.category = 'Geçersiz kategori.';
  }
  if (fields.youtube && !parseYouTubeId(fields.youtube)) {
    errors.youtube = 'Geçerli bir YouTube linki değil.';
  }
  if (fields.order_index && Number.isNaN(Number(fields.order_index))) {
    errors.order_index = 'Sıra bir sayı olmalı.';
  }
  return errors;
}

function revalidateAll() {
  revalidatePath('/admin/galeri');
  revalidatePath('/tr/galeri');
  revalidatePath('/en/galeri');
  revalidatePath('/tr/tesis-turu');
  revalidatePath('/en/tesis-turu');
}

export async function createGalleryItem(
  _prev: GalleryActionState,
  formData: FormData
): Promise<GalleryActionState> {
  const fields = readBaseFields(formData);
  const errors = validateBase(fields);

  const youtubeId = fields.youtube ? parseYouTubeId(fields.youtube) : null;
  const photo = formData.get('photo');
  const hasPhoto = photo instanceof File && photo.size > 0;
  if (!hasPhoto && !youtubeId && !errors.youtube) {
    errors.photo = 'Fotoğraf yükle ya da YouTube linki yapıştır.';
  }

  if (Object.keys(errors).length > 0) {
    return {status: 'error', errors};
  }

  // Video rows never carry a photo. For photos: upload first — if it
  // fails we never touch the DB.
  let uploadedUrl = '';
  if (!youtubeId && hasPhoto) {
    try {
      const result = await uploadGalleryImage(photo as File);
      uploadedUrl = result.url;
    } catch (err) {
      return {
        status: 'error',
        errors: {
          photo: err instanceof Error ? err.message : 'Görsel yüklenemedi.'
        }
      };
    }
  }

  const key =
    fields.key ||
    slugify(
      fields.title_tr || (hasPhoto ? (photo as File).name : '') || ''
    ) ||
    (youtubeId ? `video-${youtubeId.toLowerCase()}` : '') ||
    `gallery-${Date.now()}`;

  const row: GalleryItemInsert = {
    key,
    src: youtubeId ? null : uploadedUrl,
    youtube_id: youtubeId,
    category: fields.category,
    title_tr: fields.title_tr || null,
    title_en: fields.title_en || null,
    order_index: fields.order_index ? Number(fields.order_index) : 0,
    active: fields.active
  };

  const admin = createAdminClient();
  const {error} = await admin.from('gallery_items').insert(row);

  if (error) {
    // Roll the uploaded file back to keep storage consistent.
    if (uploadedUrl) await deleteGalleryImage(uploadedUrl);
    console.error('[admin.galeri.createGalleryItem]', error);
    return {status: 'error', serverError: error.message};
  }

  revalidateAll();
  redirect('/admin/galeri');
}

export async function updateGalleryItem(
  id: string,
  _prev: GalleryActionState,
  formData: FormData
): Promise<GalleryActionState> {
  const fields = readBaseFields(formData);
  const errors = validateBase(fields);
  if (Object.keys(errors).length > 0) {
    return {status: 'error', errors};
  }

  const admin = createAdminClient();

  // Load existing row to know the current src (for potential replacement).
  const {data: existing, error: loadErr} = await admin
    .from('gallery_items')
    .select('*')
    .eq('id', id)
    .maybeSingle();
  if (loadErr || !existing) {
    return {
      status: 'error',
      serverError: 'Kayıt bulunamadı veya yüklenemedi.'
    };
  }

  const youtubeId = fields.youtube ? parseYouTubeId(fields.youtube) : null;

  // If a new file was provided, upload it and remove the old one.
  // (Ignored when the item is a video.)
  let nextSrc: string | null = youtubeId ? null : existing.src;
  const photo = formData.get('photo');
  if (!youtubeId && photo instanceof File && photo.size > 0) {
    try {
      const result = await uploadGalleryImage(photo);
      // Best-effort cleanup; failures are logged but don't abort.
      if (existing.src) await deleteGalleryImage(existing.src);
      nextSrc = result.url;
    } catch (err) {
      return {
        status: 'error',
        errors: {
          photo: err instanceof Error ? err.message : 'Görsel yüklenemedi.'
        }
      };
    }
  }

  // A video link replaces the photo; a video item without a link and
  // without a photo would be empty.
  if (youtubeId && existing.src) await deleteGalleryImage(existing.src);
  if (!youtubeId && !nextSrc) {
    return {
      status: 'error',
      errors: {photo: 'Fotoğraf yükle ya da YouTube linki yapıştır.'}
    };
  }

  const key = fields.key || existing.key;

  const {error: updErr} = await admin
    .from('gallery_items')
    .update({
      key,
      src: nextSrc,
      youtube_id: youtubeId,
      category: fields.category,
      title_tr: fields.title_tr || null,
      title_en: fields.title_en || null,
      order_index: fields.order_index
        ? Number(fields.order_index)
        : existing.order_index,
      active: fields.active
    })
    .eq('id', id);

  if (updErr) {
    console.error('[admin.galeri.updateGalleryItem]', updErr);
    return {status: 'error', serverError: updErr.message};
  }

  revalidateAll();
  redirect('/admin/galeri');
}

export async function deleteGalleryItem(id: string): Promise<void> {
  const admin = createAdminClient();
  const {data: row} = await admin
    .from('gallery_items')
    .select('src')
    .eq('id', id)
    .maybeSingle();

  const {error} = await admin.from('gallery_items').delete().eq('id', id);
  if (error) {
    console.error('[admin.galeri.deleteGalleryItem]', error);
    throw new Error('Kayıt silinemedi.');
  }

  if (row?.src) {
    await deleteGalleryImage(row.src);
  }
  revalidateAll();
}

export async function toggleActive(id: string, next: boolean): Promise<void> {
  const admin = createAdminClient();
  const {error} = await admin
    .from('gallery_items')
    .update({active: next})
    .eq('id', id);
  if (error) {
    console.error('[admin.galeri.toggleActive]', error);
    throw new Error('Durum güncellenemedi.');
  }
  revalidateAll();
}
