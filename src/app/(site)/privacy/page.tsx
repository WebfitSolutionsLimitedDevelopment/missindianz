import type { Metadata } from 'next';
import PageHero from '@/components/PageHero';

export const metadata: Metadata = { title: 'Privacy policy', description: 'How Miss IndiaNZ collects, stores and uses your personal information.', alternates: { canonical: '/privacy' } };

export default function Privacy() {
  return (
    <>
      <PageHero short image="/images/site/auckland-town-hall.webp" eyebrow="Legal" title="Privacy policy" />
      <section className="section">
        <div className="narrow prose">
          <p>Miss IndiaNZ is produced by Rhythm House Ltd (“we”, “us”). We handle personal information in line with the New Zealand Privacy Act 2020.</p>
          <h2>What we collect</h2>
          <p>When you apply, we collect your name, contact details, date of birth, city, the answers you give, any social media links you share and three photographs. When you send an enquiry, we collect your name, contact details and message. Our website may use Google Analytics to understand how visitors use the site.</p>
          <h2>How we use it</h2>
          <p>We use application information only to assess applications, contact applicants and run the competition. We use enquiry information to reply to you. We do not sell your information.</p>
          <h2>How we store it</h2>
          <p>Applications and photographs are stored securely with our hosting providers. Application photos are held in private storage that only the organising team can access, and are not published without your permission.</p>
          <h2>How long we keep it</h2>
          <p>We keep unsuccessful applications for up to two years so we can contact you about future seasons, unless you ask us to delete them sooner.</p>
          <h2>Your rights</h2>
          <p>You can ask to see or correct the information we hold about you, or ask us to delete it, by emailing <a href="mailto:events@rhythmhouse.co.nz">events@rhythmhouse.co.nz</a>.</p>
        </div>
      </section>
    </>
  );
}
