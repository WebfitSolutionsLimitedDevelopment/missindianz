'use client';
import { useState } from 'react';
import { useSearchParams, useRouter } from 'next/navigation';
import { Suspense } from 'react';
import { browserSb } from '@/components/admin/ImageField';

function Login() {
  const q = useSearchParams();
  const router = useRouter();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [msg, setMsg] = useState(q.get('e') === 'denied' ? 'This account does not have Miss IndiaNZ admin access.' : q.get('e') === 'config' ? 'Supabase is not configured for this deployment.' : '');
  const [busy, setBusy] = useState(false);
  return (
    <div className="admin" style={{ display: 'grid', placeItems: 'center', padding: 20 }}>
      <form className="panel form" style={{ width: 'min(420px, 100%)' }} onSubmit={async (e) => {
        e.preventDefault(); setBusy(true); setMsg('');
        const { error } = await browserSb().auth.signInWithPassword({ email, password });
        setBusy(false);
        if (error) setMsg(error.message); else router.replace('/admin');
      }}>
        <div className="brand" style={{ color: 'var(--midnight)' }}><span className="brand-name">Miss India<b style={{ color: 'var(--gold-deep)' }}>NZ</b></span><span className="brand-sub" style={{ color: 'var(--gold-deep)' }}>Admin</span></div>
        <div className="field"><label htmlFor="em">Email</label><input id="em" type="email" value={email} onChange={(e) => setEmail(e.target.value)} autoComplete="username" required /></div>
        <div className="field"><label htmlFor="pw">Password</label><input id="pw" type="password" value={password} onChange={(e) => setPassword(e.target.value)} autoComplete="current-password" required /></div>
        {msg && <div className="notice error">{msg}</div>}
        <button className="btn btn-dark" disabled={busy}>{busy ? 'Signing in…' : 'Sign in'}</button>
      </form>
    </div>
  );
}
export default function Page() { return <Suspense><Login /></Suspense>; }
