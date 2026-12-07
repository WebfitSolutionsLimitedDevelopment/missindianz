import { adminDb } from '@/lib/admin/auth';

const cell = (v: unknown) => `"${String(v ?? '').replace(/"/g, '""')}"`;

export async function GET(req: Request) {
  const db = await adminDb();
  const season = Number(new URL(req.url).searchParams.get('season'));
  const { data } = await db.from('missindianz_applications').select('*').eq('season', season).order('created_at');
  const cols = ['created_at', 'full_name', 'email', 'phone', 'date_of_birth', 'age', 'city', 'status', 'accomplishments', 'goals', 'motivation', 'social_links', 'heard_about', 'admin_notes', 'id'];
  const csv = [cols.join(','), ...(data ?? []).map((r) => cols.map((c) => cell((r as Record<string, unknown>)[c])).join(','))].join('\n');
  return new Response(csv, { headers: { 'Content-Type': 'text/csv; charset=utf-8', 'Content-Disposition': `attachment; filename="missindianz-${season}-applications.csv"` } });
}
