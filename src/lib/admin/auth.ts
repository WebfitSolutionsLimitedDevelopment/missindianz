import 'server-only';
import { redirect } from 'next/navigation';
import { authClient, serviceClient } from '@/lib/supabase';

/** Returns the signed-in admin's email, or redirects to the login page. */
export async function requireAdmin(): Promise<string> {
  const sb = await authClient();
  if (!sb) redirect('/admin/login?e=config');
  const { data } = await sb.auth.getUser();
  const email = data.user?.email?.toLowerCase();
  if (!email) redirect('/admin/login');
  const db = serviceClient();
  if (!db) redirect('/admin/login?e=config');
  const { data: row } = await db.from('missindianz_admins').select('email').eq('email', email).maybeSingle();
  if (!row) redirect('/admin/login?e=denied');
  return email;
}

export async function adminDb() {
  await requireAdmin();
  return serviceClient()!;
}
