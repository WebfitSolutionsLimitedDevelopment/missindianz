import Header from '@/components/Header';
import Footer from '@/components/Footer';
import Reveal from '@/components/Reveal';
import { getSiteData } from '@/lib/content';

export const revalidate = 300;

export default async function SiteLayout({ children }: { children: React.ReactNode }) {
  const { settings } = await getSiteData();
  return (
    <>
      <a href="#main" className="skip">Skip to content</a>
      <Header season={settings.season} />
      <main id="main">{children}</main>
      <Footer settings={settings} />
      <Reveal />
    </>
  );
}
