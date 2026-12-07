import { adminDb } from '@/lib/admin/auth';
import { toggleEnquiry } from '@/lib/admin/actions';

export default async function Enquiries() {
  const db = await adminDb();
  const { data } = await db.from('missindianz_enquiries').select('*').order('created_at', { ascending: false }).limit(300);
  return (
    <>
      <h1>Enquiries</h1>
      <table className="tbl">
        <thead><tr><th>Received</th><th>Type</th><th>From</th><th>Message</th><th /></tr></thead>
        <tbody>
          {(data ?? []).map((e) => (
            <tr key={e.id} style={e.handled ? { opacity: 0.5 } : undefined}>
              <td>{new Date(e.created_at).toLocaleString('en-NZ', { timeZone: 'Pacific/Auckland', dateStyle: 'medium', timeStyle: 'short' })}</td>
              <td><span className="badge">{e.kind}</span></td>
              <td>{e.name}<br /><a href={`mailto:${e.email}`}>{e.email}</a>{e.phone && <><br />{e.phone}</>}{e.organisation && <><br />{e.organisation}</>}</td>
              <td style={{ whiteSpace: 'pre-wrap', maxWidth: 480 }}>{e.message}</td>
              <td><form action={toggleEnquiry}><input type="hidden" name="id" value={e.id} /><input type="hidden" name="handled" value={String(!e.handled)} /><button className="btn btn-line">{e.handled ? 'Reopen' : 'Done'}</button></form></td>
            </tr>
          ))}
          {!data?.length && <tr><td colSpan={5}>No enquiries yet.</td></tr>}
        </tbody>
      </table>
    </>
  );
}
