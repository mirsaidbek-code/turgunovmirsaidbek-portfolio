const getConfig = () => {
  const url = process.env.SUPABASE_URL?.trim().replace(/\/$/, '');
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY?.trim();
  const bucket = process.env.SUPABASE_STORAGE_BUCKET?.trim() || 'portfolio-media';
  return { url, key, bucket };
};

export function isSupabaseConfigured(): boolean {
  const { url, key } = getConfig();
  return Boolean(url && key);
}

export async function sbRest<T = unknown>(
  table: string,
  options: {
    method?: 'GET' | 'POST' | 'PATCH' | 'DELETE';
    query?: string;
    body?: unknown;
    prefer?: string;
  } = {},
): Promise<T> {
  const { url, key } = getConfig();
  if (!url || !key) {
    throw new Error('Supabase is not configured');
  }

  const method = options.method || 'GET';
  const qs = options.query ? `?${options.query}` : '';
  const res = await fetch(`${url}/rest/v1/${encodeURIComponent(table)}${qs}`, {
    method,
    cache: 'no-store',
    headers: {
      apikey: key,
      Authorization: `Bearer ${key}`,
      'Content-Type': 'application/json',
      ...(options.prefer ? { Prefer: options.prefer } : {}),
    },
    ...(options.body !== undefined ? { body: JSON.stringify(options.body) } : {}),
  });

  if (!res.ok) {
    const text = await res.text().catch(() => '');
    throw new Error(`Supabase ${method} ${table} failed (${res.status}): ${text}`);
  }

  if (res.status === 204) return undefined as T;
  const text = await res.text();
  return (text ? JSON.parse(text) : undefined) as T;
}

export async function sbStorageUpload(
  storagePath: string,
  buffer: ArrayBuffer,
  contentType: string,
): Promise<string> {
  const { url, key, bucket } = getConfig();
  if (!url || !key) throw new Error('Supabase Storage is not configured');

  const res = await fetch(`${url}/storage/v1/object/${bucket}/${storagePath}`, {
    method: 'POST',
    headers: {
      apikey: key,
      Authorization: `Bearer ${key}`,
      'Content-Type': contentType,
      'x-upsert': 'false',
    },
    body: buffer,
  });

  if (!res.ok) {
    const text = await res.text().catch(() => '');
    throw new Error(`Supabase Storage upload failed (${res.status}): ${text}`);
  }

  return `${url}/storage/v1/object/public/${bucket}/${storagePath}`;
}

export async function sbStorageDelete(paths: string[]): Promise<void> {
  if (!paths.length) return;
  const { url, key, bucket } = getConfig();
  if (!url || !key) return;

  await fetch(`${url}/storage/v1/object/${bucket}`, {
    method: 'DELETE',
    headers: {
      apikey: key,
      Authorization: `Bearer ${key}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({ prefixes: paths }),
  }).catch(() => null);
}
