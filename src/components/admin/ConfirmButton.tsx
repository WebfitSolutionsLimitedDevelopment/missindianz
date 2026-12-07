'use client';
export default function ConfirmButton({ label = 'Delete' }: { label?: string }) {
  return <button className="btn btn-line" style={{ color: '#b3423a' }} onClick={(e) => { if (!window.confirm('Delete this item? This cannot be undone.')) e.preventDefault(); }}>{label}</button>;
}
