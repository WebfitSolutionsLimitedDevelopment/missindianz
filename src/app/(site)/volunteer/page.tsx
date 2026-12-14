import type { Metadata } from 'next';
import PageHero from '@/components/PageHero';
import EnquiryForm from '@/components/EnquiryForm';

export const metadata: Metadata = {
  title: 'Volunteer with us',
  description: 'Join the Miss IndiaNZ production team. We welcome volunteers to help with coordination and event management.',
  alternates: { canonical: '/volunteer' },
};

export default function Volunteer() {
  return (
    <>
      <PageHero short image="/images/site/dance.webp" eyebrow="Volunteer" title="Be part of the production team" lead="Help us bring one of New Zealand’s most-loved cultural nights to life." />
      <section className="section">
        <div className="wrap split" style={{ alignItems: 'start' }}>
          <div className="reveal">
            <h2>Why volunteer?</h2>
            <p className="lead">We are looking for volunteers to help with coordination and event management, behind the scenes and front of house.</p>
            <ul className="checklist">
              <li>Get hands-on experience of a professional live production</li>
              <li>Work alongside the Rhythm House events and film team</li>
              <li>Meet people across the Kiwi-Indian community</li>
            </ul>
          </div>
          <div className="reveal">
            <h3>Register your interest</h3>
            <EnquiryForm kind="volunteer" messageLabel="Tell us a little about yourself and how you’d like to help" submitLabel="Register" />
          </div>
        </div>
      </section>
    </>
  );
}
