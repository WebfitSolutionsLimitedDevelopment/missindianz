import type { Metadata } from 'next';
import Link from 'next/link';
import PageHero from '@/components/PageHero';
import ApplicationForm from '@/components/ApplicationForm';
import EnquiryForm from '@/components/EnquiryForm';
import { getSiteData } from '@/lib/content';
import { SUPABASE_URL, SUPABASE_ANON_KEY } from '@/lib/env';

export async function generateMetadata(): Promise<Metadata> {
  const { settings } = await getSiteData();
  return {
    title: `Enter Miss IndiaNZ ${settings.season}: register your interest`,
    description: `Apply for Miss IndiaNZ ${settings.season}. Open to women of Indian origin living in New Zealand, aged 18 and over. Registration is free and takes about ten minutes.`,
    alternates: { canonical: '/enter' },
  };
}

export default async function Enter() {
  const { settings, dates } = await getSiteData();
  return (
    <>
      <PageHero short image="/images/site/runway-wide.webp" eyebrow={settings.announcement.eyebrow} title={<>Enter Miss IndiaNZ <em className="gold">{settings.season}</em></>} lead="Open to women of Indian origin living in New Zealand, aged 18 and over. Registering is free." />
      <section className="section">
        <div className="wrap split wide-right" style={{ alignItems: 'start' }}>
          <aside className="reveal" style={{ position: 'sticky', top: 110 }}>
            <div className="eyebrow">Before you start</div>
            <h3>You will need</h3>
            <ul className="checklist">
              <li>About ten minutes</li>
              <li>Three recent photographs: a headshot, a full-length photo and one of your choice</li>
              <li>A few words about your accomplishments, goals and why you want to take part</li>
            </ul>
            <h3 style={{ marginTop: 40 }}>Key dates</h3>
            <dl className="dates">{dates.slice(0, 4).map((d) => <div key={d.id}><dt>{d.label}</dt><dd>{d.date_text}</dd></div>)}</dl>
            <p style={{ marginTop: 24, color: 'var(--muted)', fontSize: '.95rem' }}>Read <Link href="/competition" style={{ textDecoration: 'underline' }}>how the competition works</Link> and the <Link href="/faq" style={{ textDecoration: 'underline' }}>FAQs</Link>. Questions? Email <a href={`mailto:${settings.contactEmail}`} style={{ textDecoration: 'underline' }}>{settings.contactEmail}</a>.</p>
          </aside>
          <div className="reveal">
            {settings.applicationsOpen ? (
              <>
                <h2>Registration form</h2>
                <p className="lead" style={{ marginBottom: 40 }}>Tell us about yourself. Our team reads every application.</p>
                <ApplicationForm season={settings.season} supabaseUrl={SUPABASE_URL} supabaseAnonKey={SUPABASE_ANON_KEY} />
              </>
            ) : (
              <>
                <h2>Applications are closed</h2>
                <p className="lead">Leave your details and we’ll let you know as soon as registrations open for Miss IndiaNZ {settings.season}.</p>
                <EnquiryForm kind="contact" messageLabel="Anything you’d like us to know?" submitLabel="Notify me" />
              </>
            )}
          </div>
        </div>
      </section>
    </>
  );
}
