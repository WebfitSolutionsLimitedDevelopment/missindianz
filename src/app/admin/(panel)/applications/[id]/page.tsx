import { notFound } from 'next/navigation';
import { adminDb } from '@/lib/admin/auth';
import { updateApplication } from '@/lib/admin/actions';
import { APPLICATIONS_BUCKET } from '@/lib/env';

export default async function Application({ params, searchParams }: { params: Promise<{ id: string }>; searchParams: Promise<{ saved?: string }> }) {
  const { id } = await params;
  const { saved } = await searchParams;
  const db = await adminDb();
  const { data: a } = await db.from('missindianz_applications').select('*').eq('id', id).maybeSingle();
  if (!a) notFound();
  const { data: signed } = await db.storage.from(APPLICATIONS_BUCKET).createSignedUrls(a.photo_paths, 60 * 30);
  const rows: [string, string | null][] = [
    ['Email', a.email], ['Phone', a.phone], ['Date of birth', `${a.date_of_birth ?? ''} (age ${a.age})`], ['City', a.city],
    ['Accomplishments', a.accomplishments], ['Goals', a.goals], ['Why Miss IndiaNZ', a.motivation],
    ['Social media', a.social_links], ['Heard about us', a.heard_about],
    ['Received', new Date(a.created_at).toLocaleString('en-NZ', { timeZone: 'Pacific/Auckland' })], ['Reference', a.id.slice(0, 8).toUpperCase()],
  ];
  return (
    <>
      <h1>{a.full_name}</h1>
      {saved && <p className="notice">Saved.</p>}
      <div className="grid-3" style={{ marginBottom: 24 }}>
        {(signed ?? []).map((s, i) => s.signedUrl && (
          <a key={i} href={s.signedUrl} target="_blank" rel="noopener">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={s.signedUrl} alt={`Photo ${i + 1}`} style={{ width: '100%', aspectRatio: '3/4', objectFit: 'cover' }} />
          </a>
        ))}
      </div>
      <div className="split" style={{ alignItems: 'start' }}>
        <table className="tbl"><tbody>{rows.map(([k, v]) => <tr key={k}><th style={{ width: 160 }}>{k}</th><td style={{ whiteSpace: 'pre-wrap' }}>{v || '-'}</td></tr>)}</tbody></table>
        <form action={updateApplication} className="panel form">
          <input type="hidden" name="id" value={a.id} />
          <div className="field"><label>Status</label>
            <select name="status" defaultValue={a.status}>{['new', 'shortlisted', 'audition', 'finalist', 'declined', 'withdrawn'].map((s) => <option key={s}>{s}</option>)}</select>
          </div>
          <div className="field"><label>Team notes (private)</label><textarea name="admin_notes" defaultValue={a.admin_notes ?? ''} /></div>
          <button className="btn btn-dark">Save</button>
          <p style={{ fontSize: '.85rem', color: 'var(--muted)' }}>Photo links expire after 30 minutes. Reload the page for fresh links.</p>
        </form>
      </div>
    </>
  );
}
