import Link from 'next/link';
import { requireAdmin } from '@/lib/admin/auth';
import { signOut } from '@/lib/admin/actions';
import { TABLES } from '@/lib/admin/tables';

export const dynamic = 'force-dynamic';

export default async function Panel({ children }: { children: React.ReactNode }) {
  const email = await requireAdmin();
  return (
    <div className="admin">
      <div className="admin-bar">
        <div className="wrap">
          <Link href="/admin" className="brand"><span className="brand-name" style={{ fontSize: '1.2rem' }}>Miss India<b>NZ</b> admin</span></Link>
          <nav className="admin-nav">
            <Link href="/admin/applications">Applications</Link>
            <Link href="/admin/enquiries">Enquiries</Link>
            <Link href="/admin/settings">Settings</Link>
            {Object.entries(TABLES).map(([k, t]) => <Link key={k} href={`/admin/content/${k}`}>{t.title}</Link>)}
            <Link href="/" target="_blank">View site ↗</Link>
          </nav>
          <form action={signOut}><small style={{ marginRight: 10, opacity: .7 }}>{email}</small><button className="btn btn-ghost" style={{ minHeight: 34 }}>Sign out</button></form>
        </div>
      </div>
      <main className="wrap">{children}</main>
    </div>
  );
}
