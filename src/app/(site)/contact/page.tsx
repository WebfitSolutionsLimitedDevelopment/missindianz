import type { Metadata } from 'next';
import PageHero from '@/components/PageHero';
import EnquiryForm from '@/components/EnquiryForm';
import { getSiteData } from '@/lib/content';

export const metadata: Metadata = {
  title: 'Contact us',
  description: 'Get in touch with the Miss IndiaNZ team at Rhythm House for general, media, ticket and sponsorship enquiries.',
  alternates: { canonical: '/contact' },
};

export default async function Contact({ searchParams }: { searchParams: Promise<{ topic?: string }> }) {
  const { settings } = await getSiteData();
  const { topic } = await searchParams;
  const nomination = topic === 'nomination';
  return (
    <>
      <PageHero short image="/images/site/heritage.webp" eyebrow="Contact" title="We’d love to hear from you" lead="General questions, media requests, tickets or partnerships." />
      <section className="section">
        <div className="wrap split" style={{ alignItems: 'start' }}>
          <div className="reveal">
            <div className="eyebrow">Get in touch</div>
            <h2>The Miss IndiaNZ team</h2>
            <p className="lead">Miss IndiaNZ is produced by Rhythm House Events &amp; Films in Auckland.</p>
            <dl className="dates">
              <div><dt>Email</dt><dd><a href={`mailto:${settings.contactEmail}`}>{settings.contactEmail}</a></dd></div>
              <div><dt>Phone</dt><dd><a href={`tel:${settings.contactPhone.replace(/\s/g, '')}`}>{settings.contactPhone}</a></dd></div>
              <div><dt>Instagram</dt><dd><a href={`https://www.instagram.com/${settings.instagramHandle}/`} target="_blank" rel="noopener">@{settings.instagramHandle}</a></dd></div>
              <div><dt>Producer</dt><dd><a href="https://www.rhythmhouse.co.nz" target="_blank" rel="noopener">rhythmhouse.co.nz</a></dd></div>
            </dl>
          </div>
          <div className="reveal">
            <h3>{nomination ? 'Nominate a former contestant' : 'Send us a message'}</h3>
            {nomination && <p style={{ color: 'var(--muted)' }}>Nominate a former Miss IndiaNZ participant for the Outstanding Kiwi-Indian Role Model Award. Tell us who they are and why they inspire you.</p>}
            <EnquiryForm kind={nomination ? 'nomination' : 'contact'} messageLabel={nomination ? 'Who are you nominating, and why?' : 'Message'} submitLabel={nomination ? 'Send nomination' : 'Send message'} />
          </div>
        </div>
      </section>
    </>
  );
}
