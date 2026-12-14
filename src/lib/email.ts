import 'server-only';

/**
 * Email via Resend's HTTP API (no SDK). Needs RESEND_API_KEY and a verified sending domain
 * (EMAIL_FROM, e.g. "Miss IndiaNZ <noreply@missindianz.co.nz>"). Without a key, emails are
 * logged and skipped so local testing still works.
 */
export async function sendEmail(opts: { to: string | string[]; subject: string; html: string; replyTo?: string }) {
  const key = process.env.RESEND_API_KEY;
  const from = process.env.EMAIL_FROM ?? 'Miss IndiaNZ <noreply@missindianz.co.nz>';
  if (!key) {
    console.warn('[email] RESEND_API_KEY not set; skipped:', opts.subject, '→', opts.to);
    return { skipped: true as const };
  }
  const res = await fetch('https://api.resend.com/emails', {
    method: 'POST',
    headers: { Authorization: `Bearer ${key}`, 'Content-Type': 'application/json' },
    body: JSON.stringify({ from, to: opts.to, subject: opts.subject, html: opts.html, reply_to: opts.replyTo }),
  });
  if (!res.ok) throw new Error(`Resend ${res.status}: ${await res.text()}`);
  return { skipped: false as const };
}

export const esc = (s: unknown) =>
  String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]!);

export function emailShell(title: string, body: string) {
  return `<!doctype html><html><body style="margin:0;background:#f7f3ea;font-family:Georgia,serif;color:#0d1b3d">
  <table width="100%" cellpadding="0" cellspacing="0"><tr><td align="center" style="padding:32px 16px">
  <table width="600" cellpadding="0" cellspacing="0" style="max-width:600px;background:#fffdf8;border:1px solid #e6dcc6">
  <tr><td style="background:#0b1430;padding:28px 32px;color:#d9c08b;font-size:22px;letter-spacing:4px;text-transform:uppercase">Miss IndiaNZ</td></tr>
  <tr><td style="padding:32px;font-family:Helvetica,Arial,sans-serif;font-size:15px;line-height:1.6;color:#1d2540">
  <h1 style="font-family:Georgia,serif;font-weight:normal;font-size:24px;margin:0 0 16px;color:#0b1430">${title}</h1>${body}</td></tr>
  <tr><td style="padding:20px 32px;border-top:1px solid #e6dcc6;font-family:Helvetica,Arial,sans-serif;font-size:12px;color:#6b6f80">
  Produced by Rhythm House Events &amp; Films · events@rhythmhouse.co.nz · www.missindianz.co.nz</td></tr>
  </table></td></tr></table></body></html>`;
}
