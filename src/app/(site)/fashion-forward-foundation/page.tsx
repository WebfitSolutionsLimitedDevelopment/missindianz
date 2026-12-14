import type { Metadata } from 'next';
import PageHero from '@/components/PageHero';
import Img from '@/components/Img';
import EnquiryForm from '@/components/EnquiryForm';

export const metadata: Metadata = {
  title: 'Fashion Forward Foundation South Pacific',
  description: 'A not-for-profit empowering South Asian and South Pacific fashion designers in Aotearoa through masterclasses, mentorship and a platform to showcase their work.',
  alternates: { canonical: '/fashion-forward-foundation' },
};

export default function FFF() {
  return (
    <>
      <PageHero short image="/images/site/photoshoot.webp" eyebrow="Fashion Forward Foundation" title="Empowering South Pacific fashion designers" lead="A not-for-profit established by Shereena Noelle Sumeran, Dharmesh Parikh and Ron Lal." />
      <section className="section">
        <div className="wrap split wide-left">
          <div className="reveal prose">
            <p className="lead">The Fashion Forward Foundation South Pacific empowers South Asian fashion designers in Aotearoa through workshops, seminars and a platform to showcase their talent.</p>
            <p>Our mission is to give emerging designers from the South Pacific the tools and support they need to succeed: structured mentorship, targeted training and access to industry exposure. Our vision is to become the leading platform for launching sustainable and diverse fashion brands.</p>
            <h3>Masterclasses and training</h3>
            <p>Expert-led workshops in fashion design, business management, brand development, sustainable practice, marketing and digital fashion tools, online and in person.</p>
            <h3>Mentorship and networking</h3>
            <p>Emerging designers are paired with industry veterans for portfolio reviews, event preparation and career guidance, with priority access to public fashion events and invitations to private industry gatherings.</p>
            <h3>Community and capability</h3>
            <p>A membership community with access to fabric suppliers, fashion-tech platforms and manufacturing partners, plus collaboration and promotional opportunities.</p>
          </div>
          <div className="reveal"><div className="frame"><Img src="/images/people/shereena-sumeran.webp" alt="Shereena Noelle Sumeran, co-founder" sizes="(max-width: 900px) 100vw, 40vw" /></div></div>
        </div>
      </section>
      <section className="section paper">
        <div className="narrow">
          <h2>Keen to collaborate or learn more?</h2>
          <EnquiryForm kind="fashion-forward" orgField="Label or organisation" submitLabel="Get in touch" />
        </div>
      </section>
    </>
  );
}
