'use client';
import { useState } from 'react';
import { createBrowserClient } from '@supabase/ssr';

export function browserSb() {
  return createBrowserClient(process.env.NEXT_PUBLIC_SUPABASE_URL!, process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!);
}

/** Resize large images client-side, then upload to the public bucket with the admin's own session. */
export async function uploadPublic(file: File, folder: string): Promise<string> {
  let body: Blob = file;
  let ext = file.name.split('.').pop()?.toLowerCase() ?? 'bin';
  if (/^image\/(jpeg|png|webp)$/.test(file.type)) {
    const bmp = await createImageBitmap(file);
    const scale = Math.min(1, 2200 / Math.max(bmp.width, bmp.height));
    const c = document.createElement('canvas');
    c.width = Math.round(bmp.width * scale); c.height = Math.round(bmp.height * scale);
    c.getContext('2d')!.drawImage(bmp, 0, 0, c.width, c.height);
    const keepPng = file.type === 'image/png';
    body = await new Promise<Blob>((r) => c.toBlob((b) => r(b!), keepPng ? 'image/png' : 'image/webp', 0.85));
    ext = keepPng ? 'png' : 'webp';
  }
  const sb = browserSb();
  const path = `${folder}/${Date.now()}-${Math.random().toString(36).slice(2, 8)}.${ext}`;
  const { error } = await sb.storage.from('missindianz-public').upload(path, body, { contentType: body.type || file.type, upsert: false });
  if (error) throw error;
  return sb.storage.from('missindianz-public').getPublicUrl(path).data.publicUrl;
}

export default function ImageField({ name, value, folder, accept = 'image/*' }: { name: string; value: string | null; folder: string; accept?: string }) {
  const [url, setUrl] = useState(value ?? '');
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState('');
  return (
    <div>
      <input type="hidden" name={name} value={url} />
      {url && (/\.pdf$/i.test(url) ? <a href={url} target="_blank" rel="noopener">{url.split('/').pop()}</a> :
        // eslint-disable-next-line @next/next/no-img-element
        <img src={url} alt="" style={{ maxWidth: 220, maxHeight: 160, objectFit: 'contain', background: '#f3f1ec', marginBottom: 8 }} />)}
      <div style={{ display: 'flex', gap: 10, alignItems: 'center', flexWrap: 'wrap' }}>
        <input type="file" accept={accept} disabled={busy} onChange={async (e) => {
          const f = e.target.files?.[0]; if (!f) return;
          setBusy(true); setErr('');
          try { setUrl(await uploadPublic(f, folder)); } catch (x) { setErr(x instanceof Error ? x.message : 'Upload failed'); }
          setBusy(false);
        }} />
        {url && <button type="button" className="btn btn-line" onClick={() => setUrl('')}>Remove</button>}
        {busy && <span>Uploading…</span>}
      </div>
      <input type="text" value={url} onChange={(e) => setUrl(e.target.value)} placeholder="…or paste an image URL / path" style={{ marginTop: 8 }} />
      {err && <div className="err">{err}</div>}
    </div>
  );
}
