'use client';
import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { uploadPublic } from './ImageField';
import { addGalleryImages } from '@/lib/admin/actions';

export default function BulkGallery() {
  const [year, setYear] = useState(String(new Date().getFullYear()));
  const [msg, setMsg] = useState('');
  const router = useRouter();
  return (
    <div className="panel">
      <h3>Bulk upload photos</h3>
      <div className="row">
        <div className="field"><label>Year (or “archive”)</label><input value={year} onChange={(e) => setYear(e.target.value.trim())} /></div>
        <div className="field"><label>Photos</label><input type="file" accept="image/jpeg,image/png,image/webp" multiple onChange={async (e) => {
          const files = Array.from(e.target.files ?? []); if (!files.length || !year) return;
          const urls: string[] = [];
          for (const [i, f] of files.entries()) {
            setMsg(`Uploading ${i + 1} of ${files.length}…`);
            try { urls.push(await uploadPublic(f, `gallery/${year}`)); } catch (x) { setMsg(`Failed on ${f.name}: ${x instanceof Error ? x.message : x}`); return; }
          }
          await addGalleryImages(year, urls);
          setMsg(`Added ${urls.length} photos to ${year}.`);
          router.refresh();
        }} /></div>
      </div>
      {msg && <p className="notice">{msg}</p>}
    </div>
  );
}
