import { NextResponse } from 'next/server';
import { randomUUID } from 'node:crypto';
import { serviceClient } from '@/lib/supabase';
import { APPLICATIONS_BUCKET } from '@/lib/env';
import { getSiteData } from '@/lib/content';
import { rateLimited } from '@/lib/rate-limit';
import { clientIp } from '@/lib/request';

/** Issues three short-lived signed upload URLs in the private applications bucket. */
export async function POST() {
  const db = serviceClient();
  if (!db) return NextResponse.json({ error: 'Online applications are not connected yet. Please email events@rhythmhouse.co.nz.' }, { status: 503 });
  if (rateLimited('upload:' + (await clientIp()), 8)) return NextResponse.json({ error: 'Too many attempts. Please try again in a few minutes.' }, { status: 429 });
  const { settings } = await getSiteData();
  if (!settings.applicationsOpen) return NextResponse.json({ error: 'Applications are currently closed.' }, { status: 403 });

  const applicationId = randomUUID();
  const uploads = [];
  for (let i = 1; i <= 3; i++) {
    const path = `${settings.season}/${applicationId}/photo-${i}.jpg`;
    const { data, error } = await db.storage.from(APPLICATIONS_BUCKET).createSignedUploadUrl(path);
    if (error || !data) return NextResponse.json({ error: 'Could not prepare photo upload. Please try again.' }, { status: 500 });
    uploads.push({ path, token: data.token, signedUrl: data.signedUrl });
  }
  return NextResponse.json({ applicationId, uploads });
}
