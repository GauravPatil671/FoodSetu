import { createClient } from '@supabase/supabase-js';

const rawSupabaseUrl = (import.meta.env.VITE_SUPABASE_URL as string | undefined)?.trim();
const supabaseAnonKey = (import.meta.env.VITE_SUPABASE_ANON_KEY as string | undefined)?.trim();

function normalizeSupabaseOrigin(url?: string): string | undefined {
  if (!url) return undefined;
  try {
    return new URL(url).origin;
  } catch {
    return url.replace(/\/+$/, '');
  }
}

const supabaseUrl = normalizeSupabaseOrigin(rawSupabaseUrl);

export const isSupabaseConfigured = Boolean(supabaseUrl && supabaseAnonKey);

export const supabase = isSupabaseConfigured
  ? createClient(supabaseUrl!, supabaseAnonKey!, {
      auth: {
        persistSession: true,
        autoRefreshToken: true,
        detectSessionInUrl: true,
      },
    })
  : null;

/**
 * Uploads a base64 data URL (from file inputs) to a public Supabase Storage bucket.
 * If the value is already a regular URL/path, returns it unchanged.
 */
export async function uploadDataUrlIfNeeded(
  bucket: 'food-images' | 'avatars',
  userId: string,
  value: string | undefined,
  fallbackUrl = ''
): Promise<string> {
  if (!value) return fallbackUrl;
  if (!supabase || !value.startsWith('data:image/')) {
    return value;
  }

  try {
    const response = await fetch(value);
    const blob = await response.blob();
    const ext = blob.type.split('/')[1]?.replace('jpeg', 'jpg') || 'jpg';
    const filePath = `${userId}/${Date.now()}-${Math.random().toString(36).slice(2, 7)}.${ext}`;

    const { error } = await supabase.storage.from(bucket).upload(filePath, blob, {
      contentType: blob.type,
      upsert: true,
    });

    if (error) {
      return fallbackUrl || value;
    }

    const { data } = supabase.storage.from(bucket).getPublicUrl(filePath);
    return data.publicUrl || fallbackUrl || value;
  } catch {
    return fallbackUrl || value;
  }
}
