import type { Metadata } from 'next';
import PageHero from '@/components/PageHero';

export const metadata: Metadata = { title: 'Terms & conditions', description: 'Terms for entering Miss IndiaNZ and using this website.', alternates: { canonical: '/terms' } };

export default function Terms() {
  return (
    <>
      <PageHero short image="/images/site/auckland-town-hall.webp" eyebrow="Legal" title="Terms & conditions" />
      <section className="section">
        <div className="narrow prose">
          <p className="notice">This is a summary of the main terms of entry. Finalists receive a full contestant agreement, with the season’s schedule and any participation fee, before accepting a place.</p>
          <h2>1. Eligibility</h2>
          <p>Applicants must be women of Indian origin, living in New Zealand, 18 years or older at the time of the event, and not married. We may ask for proof of identity and age.</p>
          <h2>2. Registration and selection</h2>
          <p>Registering your interest is free and does not guarantee a place. Rhythm House Ltd selects finalists at its discretion following review and audition. Information you provide must be true and complete.</p>
          <h2>3. Participation</h2>
          <p>Finalists are expected to attend the official launch, workshops, rehearsals and the grand finale on the dates confirmed in their contestant agreement, and to provide their own outfits for each round unless an outfit is supplied by a partner. Sponsored outfits must be returned after the event.</p>
          <h2>4. Media and publicity</h2>
          <p>Photos and video of finalists taken during the programme may be used to promote Miss IndiaNZ in marketing, social media and media coverage. Finalists are asked to check with the organisers before giving media interviews about the contest, and to post respectfully about the event and fellow contestants.</p>
          <h2>5. Conduct</h2>
          <p>Treat fellow contestants, crew and supporters with courtesy and respect. Bullying or disrespectful behaviour may lead to disqualification.</p>
          <h2>6. The crown</h2>
          <p>The winner is asked to return the official crown, in good condition, at least one month before the following year’s event.</p>
          <h2>7. Changes and cancellation</h2>
          <p>If the event must be postponed or cancelled for reasons beyond our control, we will communicate changes clearly and support contestants through them.</p>
          <h2>8. Website</h2>
          <p>Content on this website, including photographs and video, belongs to Rhythm House Ltd or its photographers and may not be reused without permission.</p>
          <p>Questions: <a href="mailto:events@rhythmhouse.co.nz">events@rhythmhouse.co.nz</a></p>
        </div>
      </section>
    </>
  );
}
