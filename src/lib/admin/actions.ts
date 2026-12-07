'use server';
import { revalidatePath } from 'next/cache';
import { redirect } from 'next/navigation';
import { adminDb } from './auth';
import { TABLES } from './tables';
import { authClient } from '@/lib/supabase';

function coerce(type: string, raw: FormDataEntryValue | null) {
  const v = typeof raw === 'string' ? raw.trim() : '';
  switch (type) {
    case 'number': return v === '' ? null : Number(v);
    case 'bool': return raw === 'on';
    case 'list': return v.split(/[\n,]+/).map((s) => s.trim().replace(/^https?:\/\/(player\.)?vimeo\.com\/(video\/)?/, '').replace(/\D.*$/, '')).filter(Boolean);
    default: return v === '' ? null : v;
  }
}

export async function saveRow(slug: string, formData: FormData) {
  const def = TABLES[slug];
  if (!def) throw new Error('Unknown table');
  const db = await adminDb();
  const row: Record<string, unknown> = {};
  for (const f of def.fields) row[f.name] = coerce(f.type, formData.get(f.name));
  const id = formData.get('__id');
  const { error } = id
    ? await db.from(def.table).update(row).eq(def.key, def.key === 'year' ? Number(id) : String(id))
    : await db.from(def.table).insert(row);
  if (error) redirect(`/admin/content/${slug}?error=${encodeURIComponent(error.message)}`);
  revalidatePath('/', 'layout');
  redirect(`/admin/content/${slug}?saved=1`);
}

export async function deleteRow(slug: string, formData: FormData) {
  const def = TABLES[slug];
  const db = await adminDb();
  const id = String(formData.get('__id'));
  await db.from(def.table).delete().eq(def.key, def.key === 'year' ? Number(id) : id);
  revalidatePath('/', 'layout');
  redirect(`/admin/content/${slug}?deleted=1`);
}

export async function addGalleryImages(year: string, urls: string[]) {
  const db = await adminDb();
  const { count } = await db.from('missindianz_gallery').select('*', { count: 'exact', head: true }).eq('year', year);
  const rows = urls.map((image_url, i) => ({ year, image_url, sort: (count ?? 0) + i }));
  const { error } = await db.from('missindianz_gallery').insert(rows);
  if (error) throw new Error(error.message);
  revalidatePath('/', 'layout');
}

export async function saveSettings(formData: FormData) {
  const db = await adminDb();
  const get = (k: string) => String(formData.get(k) ?? '').trim();
  const entries: [string, unknown][] = [
    ['season', Number(get('season'))],
    ['applicationsOpen', formData.get('applicationsOpen') === 'on'],
    ['announcement', { eyebrow: get('a_eyebrow'), title: get('a_title'), body: get('a_body'), ctaLabel: get('a_cta') || 'Register your interest' }],
    ['heroVimeoId', get('heroVimeoId') || null],
    ['highlightsVimeoId', get('highlightsVimeoId') || null],
    ['instagramHandle', get('instagramHandle').replace(/^@/, '') || 'missindianz'],
    ['instagramPosts', get('instagramPosts').split(/\s+/).filter((u) => u.startsWith('https://www.instagram.com/'))],
    ['sponsorshipProposalUrl', get('sponsorshipProposalUrl') || null],
    ['mispUrl', get('mispUrl') || null],
    ['contactEmail', get('contactEmail')],
    ['contactPhone', get('contactPhone')],
  ];
  const { error } = await db.from('missindianz_settings').upsert(entries.map(([key, value]) => ({ key, value, updated_at: new Date().toISOString() })));
  if (error) redirect(`/admin/settings?error=${encodeURIComponent(error.message)}`);
  revalidatePath('/', 'layout');
  redirect('/admin/settings?saved=1');
}

const STATUSES = ['new', 'shortlisted', 'audition', 'finalist', 'declined', 'withdrawn'];
export async function updateApplication(formData: FormData) {
  const db = await adminDb();
  const id = String(formData.get('id'));
  const status = String(formData.get('status'));
  if (!STATUSES.includes(status)) throw new Error('bad status');
  await db.from('missindianz_applications').update({ status, admin_notes: String(formData.get('admin_notes') ?? '') || null }).eq('id', id);
  redirect(`/admin/applications/${id}?saved=1`);
}

export async function toggleEnquiry(formData: FormData) {
  const db = await adminDb();
  await db.from('missindianz_enquiries').update({ handled: formData.get('handled') === 'true' }).eq('id', String(formData.get('id')));
  revalidatePath('/admin/enquiries');
}

export async function signOut() {
  const sb = await authClient();
  await sb?.auth.signOut();
  redirect('/admin/login');
}
