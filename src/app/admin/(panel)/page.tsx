import Link from 'next/link';
import { adminDb } from '@/lib/admin/auth';
import { getSiteData } from '@/lib/content';

export default async function Dashboard() {
  const db = await adminDb();
  const { settings } = await getSiteData();
  const [{ count: apps }, { count: newApps }, { count: enq }] = await Promise.all([
    db.from('missindianz_applications').select('*', { count: 'exact', head: true }).eq('season', settings.season),
    db.from('missindianz_applications').select('*', { count: 'exact', head: true }).eq('season', settings.season).eq('status', 'new'),
    db.from('missindianz_enquiries').select('*', { count: 'exact', head: true }).eq('handled', false),
  ]);
  return (
    <>
      <h1>Dashboard</h1>
      <div className="grid-3">
        <Link className="panel" href="/admin/applications"><div className="eyebrow">{settings.season} applications</div><h2>{apps ?? 0}</h2><p>{newApps ?? 0} new</p></Link>
        <Link className="panel" href="/admin/enquiries"><div className="eyebrow">Open enquiries</div><h2>{enq ?? 0}</h2></Link>
        <Link className="panel" href="/admin/settings"><div className="eyebrow">Applications</div><h2>{settings.applicationsOpen ? 'Open' : 'Closed'}</h2><p>Season {settings.season}</p></Link>
      </div>
      <div className="panel">
        <h3>Each year</h3>
        <ol>
          <li>Settings: change the season, announcement and open applications.</li>
          <li>Key dates and Entry fees: add the new season’s rows.</li>
          <li>After the show: add the event, winners, contestants and gallery photos for that year.</li>
          <li>Sponsors: untick last year’s partners that aren’t returning and add the new ones.</li>
        </ol>
      </div>
    </>
  );
}
