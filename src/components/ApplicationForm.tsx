'use client';
import { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { createClient } from '@supabase/supabase-js';

type Errors = Record<string, string | undefined>;
const DRAFT = 'minz-application-draft';
const TEXT_FIELDS = ['fullName', 'email', 'phone', 'dateOfBirth', 'city', 'accomplishments', 'goals', 'motivation', 'socialLinks', 'heardAbout'] as const;

/** Resize to max 2000px and re-encode as JPEG in the browser: keeps uploads small and strips EXIF/location. */
async function compress(file: File): Promise<Blob> {
  const bmp = await createImageBitmap(file, { imageOrientation: 'from-image' } as ImageBitmapOptions);
  const scale = Math.min(1, 2000 / Math.max(bmp.width, bmp.height));
  const canvas = document.createElement('canvas');
  canvas.width = Math.round(bmp.width * scale);
  canvas.height = Math.round(bmp.height * scale);
  canvas.getContext('2d')!.drawImage(bmp, 0, 0, canvas.width, canvas.height);
  return new Promise((res, rej) => canvas.toBlob((b) => (b ? res(b) : rej(new Error('encode'))), 'image/jpeg', 0.86));
}

export default function ApplicationForm({ season, supabaseUrl, supabaseAnonKey }: { season: number; supabaseUrl: string; supabaseAnonKey: string }) {
  const [values, setValues] = useState<Record<string, string>>({});
  const [photos, setPhotos] = useState<(Blob | null)[]>([null, null, null]);
  const [previews, setPreviews] = useState<(string | null)[]>([null, null, null]);
  const [decl, setDecl] = useState({ declEligibility: false, declResidency: false, declTerms: false });
  const [errors, setErrors] = useState<Errors>({});
  const [status, setStatus] = useState<'idle' | 'uploading' | 'saving' | 'done' | 'error'>('idle');
  const [progress, setProgress] = useState(0);
  const [message, setMessage] = useState('');
  const [reference, setReference] = useState('');
  const startedAt = useRef(Date.now());
  const formRef = useRef<HTMLFormElement>(null);

  useEffect(() => {
    try { const d = JSON.parse(localStorage.getItem(DRAFT) ?? '{}'); setValues(d); } catch { /* ignore */ }
  }, []);
  useEffect(() => {
    const t = setTimeout(() => localStorage.setItem(DRAFT, JSON.stringify(values)), 400);
    return () => clearTimeout(t);
  }, [values]);

  const set = (k: string) => (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    setValues((v) => ({ ...v, [k]: e.target.value }));
    if (errors[k]) setErrors((x) => ({ ...x, [k]: undefined }));
  };

  async function pickPhoto(i: number, file?: File) {
    if (!file) return;
    if (!file.type.startsWith('image/')) { setErrors((x) => ({ ...x, photos: 'Please choose an image file (JPG, PNG or HEIC).' })); return; }
    if (file.size > 30 * 1024 * 1024) { setErrors((x) => ({ ...x, photos: 'That photo is over 30 MB. Please choose a smaller one.' })); return; }
    try {
      const blob = await compress(file);
      setPhotos((p) => p.map((b, j) => (j === i ? blob : b)));
      setPreviews((p) => p.map((u, j) => { if (j === i) { if (u) URL.revokeObjectURL(u); return URL.createObjectURL(blob); } return u; }));
      setErrors((x) => ({ ...x, photos: undefined }));
    } catch {
      setErrors((x) => ({ ...x, photos: 'We couldn’t read that photo. Please try a JPG or PNG.' }));
    }
  }
  const removePhoto = (i: number) => {
    setPhotos((p) => p.map((b, j) => (j === i ? null : b)));
    setPreviews((p) => p.map((u, j) => { if (j === i) { if (u) URL.revokeObjectURL(u); return null; } return u; }));
  };

  function validate(): Errors {
    const e: Errors = {};
    const v = (k: string) => (values[k] ?? '').trim();
    if (v('fullName').length < 2) e.fullName = 'Please enter your full name';
    if (!/^\S+@\S+\.\S+$/.test(v('email'))) e.email = 'Please enter a valid email address';
    if (!/^[+()\d\s-]{7,20}$/.test(v('phone'))) e.phone = 'Please enter a valid phone number';
    if (!v('dateOfBirth')) e.dateOfBirth = 'Please enter your date of birth';
    else {
      const d = new Date(v('dateOfBirth')); const n = new Date();
      let age = n.getFullYear() - d.getFullYear(); if (n < new Date(n.getFullYear(), d.getMonth(), d.getDate())) age--;
      if (age < 18) e.dateOfBirth = 'You must be 18 or over to enter';
    }
    if (v('city').length < 2) e.city = 'Which city do you live in?';
    for (const k of ['accomplishments', 'goals', 'motivation']) if (v(k).length < 30) e[k] = 'Please share a little more (at least 30 characters)';
    if (photos.some((p) => !p)) e.photos = 'Please add all three photographs';
    if (!decl.declEligibility) e.declEligibility = 'Required';
    if (!decl.declResidency) e.declResidency = 'Required';
    if (!decl.declTerms) e.declTerms = 'Required';
    return e;
  }

  async function submit(ev: React.FormEvent) {
    ev.preventDefault();
    const e = validate();
    setErrors(e);
    if (Object.values(e).some(Boolean)) {
      setMessage('Please check the highlighted fields.');
      setStatus('error');
      requestAnimationFrame(() => formRef.current?.querySelector<HTMLElement>('.invalid input, .invalid textarea, .invalid')?.scrollIntoView({ behavior: 'smooth', block: 'center' }));
      return;
    }
    setMessage('');
    try {
      setStatus('uploading'); setProgress(5);
      const r = await fetch('/api/apply/upload-urls', { method: 'POST' });
      const prep = await r.json();
      if (!r.ok) throw new Error(prep.error);
      const sb = createClient(supabaseUrl, supabaseAnonKey, { auth: { persistSession: false } });
      for (let i = 0; i < 3; i++) {
        const u = prep.uploads[i];
        const { error } = await sb.storage.from('missindianz-applications').uploadToSignedUrl(u.path, u.token, photos[i]!, { contentType: 'image/jpeg' });
        if (error) throw new Error('Photo upload failed. Please check your connection and try again.');
        setProgress(15 + (i + 1) * 25);
      }
      setStatus('saving');
      const payload = {
        ...Object.fromEntries(TEXT_FIELDS.map((k) => [k, (values[k] ?? '').trim()])),
        ...decl, applicationId: prep.applicationId, photoPaths: prep.uploads.map((u: { path: string }) => u.path),
        website: (formRef.current?.elements.namedItem('website') as HTMLInputElement)?.value ?? '', startedAt: startedAt.current,
      };
      const s = await fetch('/api/apply', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(payload) });
      const res = await s.json();
      if (!s.ok) {
        if (res.fields) setErrors(Object.fromEntries(Object.entries(res.fields).map(([k, v]) => [k, (v as string[])[0]])));
        throw new Error(res.error);
      }
      setProgress(100); setReference(res.reference ?? ''); setStatus('done');
      localStorage.removeItem(DRAFT);
      window.scrollTo({ top: (formRef.current?.offsetTop ?? 0) - 120, behavior: 'smooth' });
    } catch (err) {
      setStatus('error');
      setMessage(err instanceof Error && err.message ? err.message : 'Something went wrong. Please try again.');
    }
  }

  if (status === 'done') {
    return (
      <div className="success" ref={formRef as unknown as React.RefObject<HTMLDivElement>}>
        <div className="eyebrow">Application received</div>
        <h2>Thank you{values.fullName ? `, ${values.fullName.split(/\s+/)[0]}` : ''}</h2>
        <p className="lead" style={{ marginInline: 'auto' }}>Your Miss IndiaNZ {season} registration and photographs are with our team. We’ve sent a confirmation to {values.email}.</p>
        {reference && <p>Your reference: <strong>{reference}</strong></p>}
        <p>If you are shortlisted, we’ll be in touch about an audition.</p>
        <div className="btn-row" style={{ justifyContent: 'center' }}><Link href="/competition" className="btn btn-line">Read about the competition</Link></div>
      </div>
    );
  }

  const busy = status === 'uploading' || status === 'saving';
  const F = ({ k, label, type = 'text', hint, auto, area, req = true }: { k: string; label: string; type?: string; hint?: string; auto?: string; area?: boolean; req?: boolean }) => (
    <div className={`field${errors[k] ? ' invalid' : ''}`}>
      <label htmlFor={k}>{label}{req ? '' : ' (optional)'}</label>
      {hint && <p className="hint">{hint}</p>}
      {area ? (
        <textarea id={k} name={k} value={values[k] ?? ''} onChange={set(k)} maxLength={3000} aria-invalid={!!errors[k]} aria-describedby={errors[k] ? `${k}-err` : undefined} />
      ) : (
        <input id={k} name={k} type={type} value={values[k] ?? ''} onChange={set(k)} autoComplete={auto} aria-invalid={!!errors[k]} aria-describedby={errors[k] ? `${k}-err` : undefined} />
      )}
      {errors[k] && <div className="err" id={`${k}-err`}>{errors[k]}</div>}
    </div>
  );

  return (
    <form className="form" onSubmit={submit} noValidate ref={formRef}>
      <fieldset>
        <legend><small>01</small> About you</legend>
        {F({ k: 'fullName', label: 'Full name', auto: 'name' })}
        <div className="row">
          {F({ k: 'email', label: 'Email', type: 'email', auto: 'email' })}
          {F({ k: 'phone', label: 'Mobile number', type: 'tel', auto: 'tel' })}
        </div>
        <div className="row">
          {F({ k: 'dateOfBirth', label: 'Date of birth', type: 'date', auto: 'bday' })}
          {F({ k: 'city', label: 'Which city do you live in?', auto: 'address-level2' })}
        </div>
      </fieldset>

      <fieldset>
        <legend><small>02</small> Your story</legend>
        {F({ k: 'accomplishments', label: 'Your most significant accomplishments', area: true, hint: 'Personal, academic or professional. Feel free to highlight skills you’ve developed or challenges you’ve overcome.' })}
        {F({ k: 'goals', label: 'Your goals for the future', area: true, hint: 'How do you plan to achieve them, and what motivates you?' })}
        {F({ k: 'motivation', label: 'Why do you wish to enter Miss IndiaNZ?', area: true })}
        {F({ k: 'socialLinks', label: 'Social media links', req: false, hint: 'Instagram, Facebook, TikTok and so on.' })}
        <div className="field">
          <label htmlFor="heardAbout">How did you hear about us? (optional)</label>
          <select id="heardAbout" value={values.heardAbout ?? ''} onChange={set('heardAbout')}>
            <option value="">Choose one</option>
            {['Instagram', 'Facebook', 'Friend or family', 'Former contestant', 'Radio Tarana', 'Indian Newslink', 'Attended a previous show', 'Other'].map((o) => <option key={o}>{o}</option>)}
          </select>
        </div>
      </fieldset>

      <fieldset>
        <legend><small>03</small> Three recent photographs</legend>
        <p className="hint" style={{ margin: 0, color: 'var(--muted)' }}>A clear headshot, a full-length photo and one of your choice. Recent, natural and unfiltered works best. Your photos are stored privately and only seen by the organising team.</p>
        <div className={`photo-slots${errors.photos ? ' invalid' : ''}`}>
          {['Headshot', 'Full length', 'Your choice'].map((label, i) => (
            <div className="photo-slot" key={label}>
              {previews[i] ? (
                <>
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={previews[i]!} alt={`${label} preview`} />
                  <button type="button" className="remove" onClick={() => removePhoto(i)} aria-label={`Remove ${label} photo`}>×</button>
                </>
              ) : (
                <label>
                  <span className="slot-label">{label}</span>
                  <span>Tap to add photo</span>
                  <input type="file" accept="image/*" onChange={(e) => pickPhoto(i, e.target.files?.[0])} aria-label={`${label} photo`} />
                </label>
              )}
            </div>
          ))}
        </div>
        {errors.photos && <div className="err" style={{ color: '#b3423a', fontSize: '.85rem' }}>{errors.photos}</div>}
      </fieldset>

      <fieldset>
        <legend><small>04</small> Declarations</legend>
        {([
          ['declEligibility', 'I confirm that I am a woman of Indian origin, 18 years or older, and not married.'],
          ['declResidency', 'I live in New Zealand and am a New Zealand citizen or resident.'],
          ['declTerms', <>I agree to the <Link href="/terms" target="_blank" style={{ textDecoration: 'underline' }}>terms and conditions</Link> and <Link href="/privacy" target="_blank" style={{ textDecoration: 'underline' }}>privacy policy</Link>, and that my details and photos may be reviewed by the Miss IndiaNZ organising team.</>],
        ] as const).map(([k, text]) => (
          <label key={k} className={`check${errors[k] ? ' invalid' : ''}`} style={errors[k] ? { color: '#b3423a' } : undefined}>
            <input type="checkbox" checked={decl[k]} onChange={(e) => { setDecl((d) => ({ ...d, [k]: e.target.checked })); setErrors((x) => ({ ...x, [k]: undefined })); }} />
            <span>{text}</span>
          </label>
        ))}
      </fieldset>

      <div className="hp" aria-hidden><label>Website<input name="website" tabIndex={-1} autoComplete="off" /></label></div>

      {status === 'error' && message && <div className="notice error" role="alert">{message}</div>}
      {busy && (
        <div className="notice" role="status">
          {status === 'uploading' ? 'Uploading your photos…' : 'Saving your application…'}
          <div className="progress"><i style={{ width: `${progress}%` }} /></div>
        </div>
      )}
      <div>
        <button className="btn btn-dark" type="submit" disabled={busy} style={{ minWidth: 260 }}>{busy ? 'Please wait…' : 'Submit application'}</button>
        <p className="hint" style={{ marginTop: 14, fontSize: '.85rem', color: 'var(--muted)' }}>Registering is free. You’ll receive an email confirmation straight away.</p>
      </div>
    </form>
  );
}
