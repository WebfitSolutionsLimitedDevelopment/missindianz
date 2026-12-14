import Link from 'next/link';
import { notFound } from 'next/navigation';
import { adminDb } from '@/lib/admin/auth';
import { TABLES } from '@/lib/admin/tables';
import { saveRow, deleteRow } from '@/lib/admin/actions';
import ImageField from '@/components/admin/ImageField';
import BulkGallery from '@/components/admin/BulkGallery';
import ConfirmButton from '@/components/admin/ConfirmButton';

type Row = Record<string, unknown>;

export default async function ContentTable({ params, searchParams }: { params: Promise<{ slug: string }>; searchParams: Promise<{ edit?: string; new?: string; saved?: string; deleted?: string; error?: string }> }) {
  const { slug } = await params;
  const sp = await searchParams;
  const def = TABLES[slug];
  if (!def) notFound();
  const db = await adminDb();
  const { data } = await db.from(def.table).select('*').order(def.orderBy, { ascending: def.ascending ?? false }).order(def.fields.some((f) => f.name === 'sort') ? 'sort' : def.key, { ascending: true });
  const rows = (data ?? []) as Row[];
  const editing = sp.edit ? rows.find((r) => String(r[def.key]) === sp.edit) : sp.new ? {} : null;

  const show = (v: unknown, col: string) => {
    if (typeof v === 'boolean') return v ? 'Yes' : 'No';
    if (v && (col === 'photo' || col === 'image_url' || col === 'logo_url' || col === 'cover_image')) {
      // eslint-disable-next-line @next/next/no-img-element
      return <img src={String(v)} alt="" />;
    }
    if (Array.isArray(v)) return v.join(', ');
    return String(v ?? '');
  };

  return (
    <>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'end', gap: 16, flexWrap: 'wrap' }}>
        <h1>{def.title}</h1>
        <Link href={`?new=1`} className="btn btn-dark">Add new</Link>
      </div>
      {def.hint && <p style={{ color: 'var(--muted)', maxWidth: '80ch' }}>{def.hint}</p>}
      {sp.saved && <p className="notice">Saved. The website updates within a few minutes.</p>}
      {sp.deleted && <p className="notice">Deleted.</p>}
      {sp.error && <p className="notice error">{sp.error}</p>}
      {slug === 'gallery' && <BulkGallery />}

      {editing && (
        <form action={saveRow.bind(null, slug)} className="panel form" key={sp.edit ?? 'new'}>
          <h3>{sp.edit ? 'Edit' : 'Add'}</h3>
          {sp.edit && <input type="hidden" name="__id" value={sp.edit} />}
          {def.fields.map((f) => {
            const v = (editing as Row)[f.name];
            return (
              <div className="field" key={f.name}>
                {f.type === 'bool' ? (
                  <label className="check"><input type="checkbox" name={f.name} defaultChecked={sp.new ? f.name === 'published' || f.name === 'active' : Boolean(v)} /> {f.label}</label>
                ) : (
                  <>
                    <label htmlFor={f.name}>{f.label}{f.required ? ' *' : ''}</label>
                    {f.hint && <p className="hint">{f.hint}</p>}
                    {f.type === 'textarea' ? <textarea id={f.name} name={f.name} defaultValue={String(v ?? '')} required={f.required} />
                      : f.type === 'list' ? <textarea id={f.name} name={f.name} defaultValue={Array.isArray(v) ? v.join('\n') : ''} style={{ minHeight: 80 }} />
                      : f.type === 'select' ? <select id={f.name} name={f.name} defaultValue={String(v ?? f.options?.[0])}>{f.options!.map((o) => <option key={o}>{o}</option>)}</select>
                      : f.type === 'image' ? <ImageField name={f.name} value={(v as string) ?? null} folder={slug} />
                      : <input id={f.name} name={f.name} type={f.type === 'number' ? 'number' : 'text'} defaultValue={v == null ? '' : String(v)} required={f.required} />}
                  </>
                )}
              </div>
            );
          })}
          <div style={{ display: 'flex', gap: 10 }}><button className="btn btn-dark">Save</button><Link href={`/admin/content/${slug}`} className="btn btn-line">Cancel</Link></div>
        </form>
      )}

      <table className="tbl">
        <thead><tr>{def.listCols.map((c) => <th key={c}>{c.replace(/_/g, ' ')}</th>)}<th /></tr></thead>
        <tbody>
          {rows.map((r) => (
            <tr key={String(r[def.key])}>
              {def.listCols.map((c) => <td key={c}>{show(r[c], c)}</td>)}
              <td style={{ whiteSpace: 'nowrap' }}>
                <Link href={`?edit=${r[def.key]}`} className="btn btn-line">Edit</Link>{' '}
                <form action={deleteRow.bind(null, slug)} className="inline-form"><input type="hidden" name="__id" value={String(r[def.key])} /><ConfirmButton /></form>
              </td>
            </tr>
          ))}
          {!rows.length && <tr><td colSpan={def.listCols.length + 1}>Nothing here yet.</td></tr>}
        </tbody>
      </table>
    </>
  );
}
