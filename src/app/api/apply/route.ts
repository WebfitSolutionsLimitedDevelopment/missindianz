import { NextResponse } from 'next/server';
import { serviceClient } from '@/lib/supabase';
import { APPLICATIONS_BUCKET, NOTIFY_EMAIL, SITE_URL } from '@/lib/env';
import { applicationSchema, ageOn } from '@/lib/schemas';
import { getSiteData } from '@/lib/content';
import { sendEmail, emailShell, esc } from '@/lib/email';
import { rateLimited } from '@/lib/rate-limit';
import { clientIp, hashIp } from '@/lib/request';

export async function POST(req: Request) {
  const db = serviceClient();
  if (!db) return NextResponse.json({ error: 'Online applications are not connected yet. Please email events@rhythmhouse.co.nz.' }, { status: 503 });
  const ip = await clientIp();
  if (rateLimited('apply:' + ip, 5)) return NextResponse.json({ error: 'Too many submissions. Please try again later.' }, { status: 429 });

  const parsed = applicationSchema.safeParse(await req.json().catch(() => null));
  if (!parsed.success) {
    return NextResponse.json({ error: 'Please check the highlighted fields.', fields: parsed.error.flatten().fieldErrors }, { status: 400 });
  }
  const a = parsed.data;
  // Bots: honeypot filled or form submitted implausibly fast. Pretend success.
  if (a.website || Date.now() - a.startedAt < 15_000) return NextResponse.json({ ok: true });

  const { settings } = await getSiteData();
  if (!settings.applicationsOpen) return NextResponse.json({ error: 'Applications are currently closed.' }, { status: 403 });

  const age = ageOn(a.dateOfBirth);
  if (age < 18 || age > 60) return NextResponse.json({ error: 'You must be 18 or over to enter.', fields: { dateOfBirth: ['You must be 18 or over to enter'] } }, { status: 400 });

  // Photos must be the three we issued for this application, and must exist.
  const prefix = `${settings.season}/${a.applicationId}/`;
  const expected = [1, 2, 3].map((i) => `${prefix}photo-${i}.jpg`);
  if (a.photoPaths.some((p, i) => p !== expected[i])) return NextResponse.json({ error: 'Photo upload mismatch. Please re-upload your photos.' }, { status: 400 });
  const { data: files } = await db.storage.from(APPLICATIONS_BUCKET).list(`${settings.season}/${a.applicationId}`);
  if ((files ?? []).filter((f) => /^photo-[123]\.jpg$/.test(f.name)).length !== 3) {
    return NextResponse.json({ error: 'We could not find all three photos. Please upload them again.' }, { status: 400 });
  }

  const { error } = await db.from('missindianz_applications').insert({
    id: a.applicationId,
    season: settings.season,
    full_name: a.fullName,
    email: a.email,
    phone: a.phone,
    date_of_birth: a.dateOfBirth,
    age,
    city: a.city,
    accomplishments: a.accomplishments,
    goals: a.goals,
    motivation: a.motivation,
    social_links: a.socialLinks || null,
    heard_about: a.heardAbout || null,
    photo_paths: a.photoPaths,
    declarations: { eligibility: true, residency: true, terms: true, at: new Date().toISOString() },
    ip_hash: hashIp(ip),
  });
  if (error) {
    if (error.code === '23505') return NextResponse.json({ ok: true });
    console.error('[apply] insert failed', error);
    return NextResponse.json({ error: 'Something went wrong saving your application. Please try again.' }, { status: 500 });
  }

  const first = a.fullName.split(/\s+/)[0];
  const rows: [string, string][] = [
    ['Name', a.fullName], ['Email', a.email], ['Phone', a.phone], ['Date of birth', `${a.dateOfBirth} (age ${age})`],
    ['City', a.city], ['Accomplishments', a.accomplishments], ['Goals', a.goals], ['Why Miss IndiaNZ', a.motivation],
    ['Social media', a.socialLinks || '-'], ['Heard about us', a.heardAbout || '-'],
  ];
  const table = `<table cellpadding="6" style="border-collapse:collapse;width:100%">${rows
    .map(([k, v]) => `<tr><td style="vertical-align:top;color:#6b6f80;width:150px;border-bottom:1px solid #eee">${k}</td><td style="border-bottom:1px solid #eee;white-space:pre-wrap">${esc(v)}</td></tr>`)
    .join('')}</table>`;

  const results = await Promise.allSettled([
    sendEmail({
      to: NOTIFY_EMAIL,
      replyTo: a.email,
      subject: `New Miss IndiaNZ ${settings.season} application: ${a.fullName} (${a.city})`,
      html: emailShell(`New application: ${esc(a.fullName)}`, `${table}
        <p style="margin-top:24px"><a href="${SITE_URL}/admin/applications/${a.applicationId}" style="background:#0b1430;color:#e3cf9f;padding:12px 20px;text-decoration:none;display:inline-block">View application and photos</a></p>`),
    }),
    sendEmail({
      to: a.email,
      replyTo: NOTIFY_EMAIL,
      subject: `We’ve received your Miss IndiaNZ ${settings.season} application`,
      html: emailShell(`Thank you, ${esc(first)}`, `
        <p>We’ve received your registration for <strong>Miss IndiaNZ ${settings.season}</strong>, along with your three photographs.</p>
        <p>Our team reviews every application personally. If you are shortlisted, we will contact you by email or phone about the next step, an audition. There is nothing you need to do in the meantime.</p>
        <p>Your reference: <strong>${a.applicationId.slice(0, 8).toUpperCase()}</strong></p>
        <p>Questions? Simply reply to this email or write to ${NOTIFY_EMAIL}.</p>
        <p style="margin-top:28px">Warm regards,<br>The Miss IndiaNZ team<br>Rhythm House Events &amp; Films</p>`),
    }),
  ]);
  results.forEach((r) => r.status === 'rejected' && console.error('[apply] email failed', r.reason));

  return NextResponse.json({ ok: true, reference: a.applicationId.slice(0, 8).toUpperCase() });
}
