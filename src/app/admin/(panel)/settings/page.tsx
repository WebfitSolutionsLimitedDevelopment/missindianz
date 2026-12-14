import { getSiteData } from '@/lib/content';
import { saveSettings } from '@/lib/admin/actions';
import { requireAdmin } from '@/lib/admin/auth';
import ImageField from '@/components/admin/ImageField';

export default async function Settings({ searchParams }: { searchParams: Promise<{ saved?: string; error?: string }> }) {
  await requireAdmin();
  const { settings: s } = await getSiteData();
  const sp = await searchParams;
  const f = (name: string, label: string, value: string | number | null, hint?: string, area = false) => (
    <div className="field"><label htmlFor={name}>{label}</label>{hint && <p className="hint">{hint}</p>}
      {area ? <textarea id={name} name={name} defaultValue={value ?? ''} /> : <input id={name} name={name} defaultValue={value ?? ''} />}</div>
  );
  return (
    <>
      <h1>Settings</h1>
      {sp.saved && <p className="notice">Saved. The website updates within a few minutes.</p>}
      {sp.error && <p className="notice error">{sp.error}</p>}
      <form action={saveSettings} className="form">
        <div className="panel form">
          <h3>Season</h3>
          <div className="row">{f('season', 'Current season (year)', s.season, 'Changing this switches the key dates and fees shown on the site to that year.')}
            <label className="check" style={{ alignSelf: 'end' }}><input type="checkbox" name="applicationsOpen" defaultChecked={s.applicationsOpen} /> Applications open</label></div>
        </div>
        <div className="panel form">
          <h3>Home page announcement</h3>
          <div className="row">{f('a_eyebrow', 'Small heading', s.announcement.eyebrow)}{f('a_title', 'Title', s.announcement.title)}</div>
          {f('a_body', 'Text', s.announcement.body, undefined, true)}
          {f('a_cta', 'Button label', s.announcement.ctaLabel)}
        </div>
        <div className="panel form">
          <h3>Video &amp; social</h3>
          <div className="row">{f('heroVimeoId', 'Hero background video (Vimeo ID)', s.heroVimeoId, 'The number at the end of the Vimeo link.')}{f('highlightsVimeoId', 'Highlights video (Vimeo ID)', s.highlightsVimeoId)}</div>
          {f('instagramHandle', 'Instagram handle', s.instagramHandle)}
          {f('instagramPosts', 'Instagram posts to feature', s.instagramPosts.join('\n'), 'Optional. Paste up to 6 Instagram post links, one per line. Leave empty to show a photo grid.', true)}
        </div>
        <div className="panel form">
          <h3>Links &amp; contact</h3>
          <div className="field"><label>Sponsorship proposal (PDF)</label><ImageField name="sponsorshipProposalUrl" value={s.sponsorshipProposalUrl} folder="documents" accept="application/pdf" /></div>
          {f('mispUrl', 'Miss India South Pacific website', s.mispUrl, 'Shown in the footer and pathway sections.')}
          <div className="row">{f('contactEmail', 'Contact email', s.contactEmail)}{f('contactPhone', 'Contact phone', s.contactPhone)}</div>
        </div>
        <button className="btn btn-dark">Save settings</button>
      </form>
    </>
  );
}
