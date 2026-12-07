import Link from 'next/link';
import { adminDb } from '@/lib/admin/auth';
import { getSiteData } from '@/lib/content';

export default async function Applications({ searchParams }: { searchParams: Promise<{ season?: string; status?: string }> }) {
  const db = await adminDb();
  const { settings } = await getSiteData();
  const sp = await searchParams;
  const season = Number(sp.season ?? settings.season);
  let q = db.from('missindianz_applications').select('id, created_at, full_name, email, phone, city, age, status').eq('season', season).order('created_at', { ascending: false });
  if (sp.status) q = q.eq('status', sp.status);
  const { data } = await q;
  return (
    <>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'end', flexWrap: 'wrap', gap: 16 }}>
        <h1>Applications {season}</h1>
        <a className="btn btn-dark" href={`/admin/applications/export?season=${season}`}>Download CSV</a>
      </div>
      <div className="tabs">
        <Link href={`?season=${season}`} aria-current={!sp.status ? 'page' : undefined}>All</Link>
        {['new', 'shortlisted', 'audition', 'finalist', 'declined', 'withdrawn'].map((s) => <Link key={s} href={`?season=${season}&status=${s}`} aria-current={sp.status === s ? 'page' : undefined}>{s}</Link>)}
      </div>
      <table className="tbl">
        <thead><tr><th>Received</th><th>Name</th><th>City</th><th>Age</th><th>Contact</th><th>Status</th></tr></thead>
        <tbody>
          {(data ?? []).map((a) => (
            <tr key={a.id}>
              <td>{new Date(a.created_at).toLocaleString('en-NZ', { timeZone: 'Pacific/Auckland', dateStyle: 'medium', timeStyle: 'short' })}</td>
              <td><Link href={`/admin/applications/${a.id}`} style={{ textDecoration: 'underline' }}>{a.full_name}</Link></td>
              <td>{a.city}</td><td>{a.age}</td><td>{a.email}<br />{a.phone}</td><td><span className="badge">{a.status}</span></td>
            </tr>
          ))}
          {!data?.length && <tr><td colSpan={6}>No applications yet.</td></tr>}
        </tbody>
      </table>
    </>
  );
}
