'use client';
import { createClient } from '@/lib/supabase/client';
import type { MediaAsset, MediaCategory } from '@/lib/types';

const MAX_EDGE = 2560;
export const MAX_VIDEO_MB = 200;

/** Read pixel size of an image file. */
function imageSize(file: Blob): Promise<{ width: number; height: number; img: HTMLImageElement }> {
  return new Promise((resolve, reject) => {
    const url = URL.createObjectURL(file);
    const img = new Image();
    img.onload = () => resolve({ width: img.naturalWidth, height: img.naturalHeight, img });
    img.onerror = reject;
    img.src = url;
  });
}

/**
 * Optimise before upload: JPEG/PNG/WebP are resized to max 2560 px and
 * re-encoded as WebP. SVG, GIF, ICO and video are uploaded untouched.
 * Next.js then serves AVIF/WebP at the right size for each screen.
 */
export async function optimizeImage(file: File): Promise<{ blob: Blob; ext: string; mime: string; width: number | null; height: number | null }> {
  if (!/^image\/(jpeg|png|webp)$/.test(file.type)) {
    let size: { width: number; height: number } | null = null;
    if (file.type.startsWith('image/') && file.type !== 'image/svg+xml') size = await imageSize(file).catch(() => null);
    const ext = (file.name.split('.').pop() || 'bin').toLowerCase();
    return { blob: file, ext, mime: file.type, width: size?.width ?? null, height: size?.height ?? null };
  }
  const { width, height, img } = await imageSize(file);
  const scale = Math.min(1, MAX_EDGE / Math.max(width, height));
  const w = Math.round(width * scale);
  const h = Math.round(height * scale);
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d');
  if (!ctx) return { blob: file, ext: 'jpg', mime: file.type, width, height };
  ctx.drawImage(img, 0, 0, w, h);
  const blob: Blob | null = await new Promise((r) => canvas.toBlob(r, 'image/webp', 0.86));
  URL.revokeObjectURL(img.src);
  // Keep the original if WebP encoding failed or made it larger
  if (!blob || (blob.size > file.size && scale === 1)) {
    return { blob: file, ext: file.type === 'image/png' ? 'png' : file.type === 'image/webp' ? 'webp' : 'jpg', mime: file.type, width, height };
  }
  return { blob, ext: 'webp', mime: 'image/webp', width: w, height: h };
}

/** Upload to the `media` bucket and register it in the media library. */
export async function uploadMedia(file: File, category: MediaCategory, title?: string): Promise<MediaAsset> {
  const isVideo = file.type.startsWith('video/');
  if (isVideo && file.size > MAX_VIDEO_MB * 1024 * 1024) throw new Error(`Video en fazla ${MAX_VIDEO_MB} MB olabilir.`);
  if (!isVideo && !file.type.startsWith('image/') && file.type !== 'application/pdf') throw new Error('Desteklenmeyen dosya türü.');

  const supabase = createClient();
  const opt = isVideo ? { blob: file, ext: (file.name.split('.').pop() || 'mp4').toLowerCase(), mime: file.type, width: null, height: null } : await optimizeImage(file);
  const now = new Date();
  const path = `${category}/${now.getFullYear()}/${String(now.getMonth() + 1).padStart(2, '0')}/${crypto.randomUUID()}.${opt.ext}`;

  const { error: upErr } = await supabase.storage.from('media').upload(path, opt.blob, {
    contentType: opt.mime, cacheControl: '31536000', upsert: false,
  });
  if (upErr) throw new Error(`Yükleme başarısız: ${upErr.message}`);
  const { data: pub } = supabase.storage.from('media').getPublicUrl(path);

  const { data: { user } } = await supabase.auth.getUser();
  const { data, error } = await supabase.from('media_assets').insert({
    path,
    public_url: pub.publicUrl,
    kind: isVideo ? 'video' : file.type === 'application/pdf' ? 'document' : 'image',
    mime: opt.mime,
    size_bytes: opt.blob.size,
    width: opt.width,
    height: opt.height,
    title: title || file.name.replace(/\.[^.]+$/, '').slice(0, 120),
    category,
    created_by: user?.id ?? null,
  }).select('*').single();
  if (error) {
    await supabase.storage.from('media').remove([path]);
    throw new Error(`Kayıt oluşturulamadı: ${error.message}`);
  }
  return data as MediaAsset;
}
