'use client';
import { useRef, useState } from 'react';

type Kind = 'contact' | 'sponsorship' | 'volunteer' | 'fashion-forward' | 'nomination';

export default function EnquiryForm({ kind, orgField, messageLabel = 'Message', submitLabel = 'Send message' }: { kind: Kind; orgField?: string; messageLabel?: string; submitLabel?: string }) {
  const [v, setV] = useState({ name: '', email: '', phone: '', organisation: '', message: '' });
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [state, setState] = useState<'idle' | 'busy' | 'done' | 'error'>('idle');
  const [msg, setMsg] = useState('');
  const started = useRef(Date.now());
  const hp = useRef<HTMLInputElement>(null);
  const set = (k: keyof typeof v) => (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => setV((x) => ({ ...x, [k]: e.target.value }));

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    const er: Record<string, string> = {};
    if (v.name.trim().length < 2) er.name = 'Please enter your name';
    if (!/^\S+@\S+\.\S+$/.test(v.email.trim())) er.email = 'Please enter a valid email address';
    if (v.message.trim().length < 10) er.message = 'Please write a short message';
    setErrors(er);
    if (Object.keys(er).length) return;
    setState('busy');
    try {
      const r = await fetch('/api/enquiry', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ ...v, kind, website: hp.current?.value ?? '', startedAt: started.current }) });
      const j = await r.json();
      if (!r.ok) { if (j.fields) setErrors(Object.fromEntries(Object.entries(j.fields).map(([k, x]) => [k, (x as string[])[0]]))); throw new Error(j.error); }
      setState('done');
    } catch (err) { setState('error'); setMsg(err instanceof Error && err.message ? err.message : 'Something went wrong. Please try again.'); }
  }

  if (state === 'done') return <div className="success"><div className="eyebrow">Message sent</div><h3>Thank you, {v.name.split(/\s+/)[0]}</h3><p>We’ve emailed you a copy and will be in touch soon.</p></div>;

  const field = (k: keyof typeof v, label: string, type = 'text', area = false, optional = false) => (
    <div className={`field${errors[k] ? ' invalid' : ''}`}>
      <label htmlFor={`${kind}-${k}`}>{label}{optional ? ' (optional)' : ''}</label>
      {area ? <textarea id={`${kind}-${k}`} value={v[k]} onChange={set(k)} maxLength={4000} /> : <input id={`${kind}-${k}`} type={type} value={v[k]} onChange={set(k)} />}
      {errors[k] && <div className="err">{errors[k]}</div>}
    </div>
  );
  return (
    <form className="form" onSubmit={submit} noValidate>
      <div className="row">{field('name', 'Name')}{field('email', 'Email', 'email')}</div>
      <div className="row">{field('phone', 'Phone', 'tel', false, true)}{orgField ? field('organisation', orgField, 'text', false, true) : <div />}</div>
      {field('message', messageLabel, 'text', true)}
      <div className="hp" aria-hidden><input ref={hp} tabIndex={-1} autoComplete="off" /></div>
      {state === 'error' && <div className="notice error" role="alert">{msg}</div>}
      <div><button className="btn btn-dark" disabled={state === 'busy'}>{state === 'busy' ? 'Sending…' : submitLabel}</button></div>
    </form>
  );
}
