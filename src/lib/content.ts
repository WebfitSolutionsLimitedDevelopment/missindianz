import 'server-only';
import { cache } from 'react';
import { publicClient } from './supabase';
import { seed } from '@/content/seed';
import type { SiteData, Settings } from './types';

const bySort = <T extends { sort: number }>(a: T, b: T) => a.sort - b.sort;

/**
 * All public content. With Supabase configured, the database is the single source of truth
 * (the admin edits it). Without it (local preview), the seed in src/content/seed.ts is used.
 */
export const getSiteData = cache(async (): Promise<SiteData> => {
  const db = publicClient();
  if (!db) return seed;
  const q = async <T,>(table: string): Promise<T[]> => {
    const { data, error } = await db.from(table).select('*');
    if (error) throw new Error(`${table}: ${error.message}`);
    return (data ?? []) as T[];
  };
  const [settingsRows, dates, fees, events, winners, contestants, people, gallery, sponsors] = await Promise.all([
    q<{ key: string; value: unknown }>('missindianz_settings'),
    q<SiteData['dates'][number]>('missindianz_dates'),
    q<SiteData['fees'][number]>('missindianz_fees'),
    q<SiteData['events'][number]>('missindianz_events'),
    q<SiteData['winners'][number]>('missindianz_winners'),
    q<SiteData['contestants'][number]>('missindianz_contestants'),
    q<SiteData['people'][number]>('missindianz_people'),
    q<SiteData['gallery'][number]>('missindianz_gallery'),
    q<SiteData['sponsors'][number]>('missindianz_sponsors'),
  ]);
  const settings = { ...seed.settings } as Settings;
  for (const r of settingsRows) (settings as Record<string, unknown>)[r.key] = r.value;
  // An empty value saved in admin should not hide the South Pacific links.
  if (!settings.mispUrl) settings.mispUrl = seed.settings.mispUrl;
  return {
    settings,
    dates: dates.filter((d) => d.season === settings.season).sort(bySort),
    fees: fees.filter((f) => f.season === settings.season).sort(bySort),
    events: events.filter((e) => e.published).sort((a, b) => b.year - a.year),
    winners: winners.sort(bySort),
    contestants: contestants.sort(bySort),
    people: people.sort(bySort),
    gallery: gallery.sort(bySort),
    sponsors: sponsors.filter((s) => s.active).sort(bySort),
  };
});

export function galleryYears(data: SiteData) {
  const years = Array.from(new Set(data.gallery.map((g) => g.year)));
  return years.sort((a, b) => (a === 'archive' ? 1 : b === 'archive' ? -1 : Number(b) - Number(a)));
}
export function hallYears(data: SiteData) {
  const ys = new Set<number>([...data.events.map((e) => e.year), ...data.winners.map((w) => w.year), ...data.contestants.map((c) => c.year)]);
  return Array.from(ys).sort((a, b) => b - a);
}
