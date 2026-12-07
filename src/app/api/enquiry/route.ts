import { NextResponse } from 'next/server';
import { serviceClient } from '@/lib/supabase';
import { NOTIFY_EMAIL } from '@/lib/env';
import { enquirySchema } from '@/lib/schemas';
import { sendEmail, emailShell, esc } from '@/lib/email';
import { rateLimited } from '@/lib/rate-limit';
import { clientIp } from '@/lib/request';

const LABEL: Record<string, string> = {
  contact: 'General enquiry', sponsorship: 'Sponsorship enquiry', volunteer: 'Volunteer registration',
  'fashion-forward': 'Fashion Forward Foundation enquiry', nomination: 'Role Model Award nomination',
};

export async function POST(req: Request) {
  const db = serviceClient();
  if (!db) return NextResponse.json({ error: 'The form is not connected yet. Please email events@rhythmhouse.co.nz.' }, { status: 503 });
  if (rateLimited('enq:' + (await clientIp()), 6)) return NextResponse.json({ error: 'Too many messages. Please try again later.' }, { status: 429 });
  const parsed = enquirySchema.safeParse(await req.json().catch(() => null));
  if (!parsed.success) return NextResponse.json({ error: 'Please check the highlighted fields.', fields: parsed.error.flatten().fieldErrors }, { status: 400 });
  const e = parsed.data;
  if (e.website || Date.now() - e.startedAt < 3_000) return NextResponse.json({ ok: true });

  const { error } = await db.from('missindianz_enquiries').insert({
    kind: e.kind, name: e.name, email: e.email, phone: e.phone || null, organisation: e.organisation || null, message: e.message,
  });
  if (error) {
    console.error('[enquiry] insert failed', error);
    return NextResponse.json({ error: 'Something went wrong. Please try again.' }, { status: 500 });
  }
  const label = LABEL[e.kind];
  await Promise.allSettled([
    sendEmail({
      to: NOTIFY_EMAIL, replyTo: e.email, subject: `${label}: ${e.name}${e.organisation ? ` (${e.organisation})` : ''}`,
      html: emailShell(label, `<p><strong>${esc(e.name)}</strong><br>${esc(e.email)}${e.phone ? `<br>${esc(e.phone)}` : ''}${e.organisation ? `<br>${esc(e.organisation)}` : ''}</p>
        <p style="white-space:pre-wrap;border-left:2px solid #c9a96a;padding-left:14px">${esc(e.message)}</p>`),
    }),
    sendEmail({
      to: e.email, replyTo: NOTIFY_EMAIL, subject: 'Thanks for getting in touch with Miss IndiaNZ',
      html: emailShell(`Thank you, ${esc(e.name.split(/\s+/)[0])}`, `<p>We’ve received your message and will get back to you soon.</p>
        <p style="white-space:pre-wrap;color:#6b6f80;border-left:2px solid #e6dcc6;padding-left:14px">${esc(e.message)}</p>
        <p>The Miss IndiaNZ team<br>Rhythm House Events &amp; Films</p>`),
    }),
  ]);
  return NextResponse.json({ ok: true });
}
