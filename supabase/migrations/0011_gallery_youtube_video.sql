-- Gallery items can now be YouTube videos. A video row has youtube_id set
-- (src stays null); a photo row keeps youtube_id null.
alter table public.gallery_items
  add column if not exists youtube_id text;

alter table public.gallery_items
  drop constraint if exists gallery_items_youtube_id_format;
alter table public.gallery_items
  add constraint gallery_items_youtube_id_format
  check (youtube_id is null or youtube_id ~ '^[A-Za-z0-9_-]{11}$');
