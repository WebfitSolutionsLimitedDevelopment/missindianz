// Seed content. Used as the live content when Supabase is not configured, and as the
// source for supabase/seed.sql (npm run seed:sql). Historic facts come from the legacy
// archive in /legacy; nothing time-bound from OUTDATED.md is carried over.
import type { SiteData } from '@/lib/types';

const SEASON = 2027;
const TBC = 'To be announced';

const c = (year: number, names: string[]) =>
  names.map((name, i) => ({
    id: `c-${year}-${i}`,
    year,
    name,
    photo: `/images/contestants/${year}/${name.toLowerCase().replace(/[^a-z0-9]+/g, '-')}.webp`,
    sort: i,
  }));

const g = (year: string, n: number, captions: Record<number, string> = {}) =>
  Array.from({ length: n }, (_, i) => ({
    id: `g-${year}-${i}`,
    year,
    image_url: `/images/gallery/${year}/${String(i + 1).padStart(2, '0')}.webp`,
    caption: captions[i + 1] ?? null,
    sort: i,
  }));

export const seed: SiteData = {
  settings: {
    season: SEASON,
    applicationsOpen: true,
    announcement: {
      eyebrow: '25 years · 2002 – 2027',
      title: 'Miss IndiaNZ 2027',
      body: 'Our 25th-anniversary season. Registrations of interest are open for young Kiwi-Indian women ready to step into the spotlight.',
      ctaLabel: 'Register your interest',
    },
    heroVimeoId: '1080462607',
    highlightsVimeoId: '1130851647',
    instagramHandle: 'missindianz',
    instagramPosts: [],
    sponsorshipProposalUrl: null,
    mispUrl: 'https://www.missindiasouthpacific.com',
    contactEmail: 'events@rhythmhouse.co.nz',
    contactPhone: '+64 21 272 7454',
  },
  dates: [
    { id: 'd1', season: SEASON, label: 'Registrations open', date_text: 'Now open', sort: 1 },
    { id: 'd2', season: SEASON, label: 'Registrations close', date_text: TBC, sort: 2 },
    { id: 'd3', season: SEASON, label: 'Online auditions & shortlisting', date_text: TBC, sort: 3 },
    { id: 'd4', season: SEASON, label: 'Official launch', date_text: TBC, sort: 4 },
    { id: 'd5', season: SEASON, label: 'Workshops & rehearsals', date_text: TBC, sort: 5 },
    { id: 'd6', season: SEASON, label: 'Grand finale', date_text: TBC, sort: 6 },
  ],
  fees: [
    { id: 'f1', season: SEASON, label: 'Registration of interest', amount_text: 'Free', note: 'No payment is taken when you apply.', sort: 1 },
    { id: 'f2', season: SEASON, label: 'Finalist participation fee', amount_text: TBC, note: 'Payable only if you accept a finalist place. Details are sent with your offer.', sort: 2 },
  ],
  events: [
    {
      year: 2025, title: 'Miss IndiaNZ 2025', edition: '23rd year', date_text: 'Friday 10 October 2025',
      venue: 'Auckland Town Hall',
      summary: 'Twenty contestants from across Aotearoa, from medical professionals and academic achievers to future entrepreneurs and sports champions, took the stage at the Auckland Town Hall in a Diwali-season celebration of elegance, fashion, music and dance. Contestants were styled in custom lehengas by partner Desi Threads.',
      vimeo_ids: ['1130851647', '1112505149', '1158020011'], cover_image: '/images/gallery/2025/01.webp', published: true,
    },
    {
      year: 2024, title: 'Miss IndiaNZ 2024', edition: '22nd year', date_text: 'Sunday 15 September 2024',
      venue: 'SkyCity Theatre, Auckland',
      summary: 'Twenty-three contestants from Christchurch, Wellington, Hamilton and Auckland competed before a packed SkyCity Theatre. Noor Randhawa was crowned Miss IndiaNZ 2024.',
      vimeo_ids: ['1010990385', '992031575', '1010933495'], cover_image: '/images/gallery/2024/01.webp', published: true,
    },
    {
      year: 2023, title: 'Miss IndiaNZ 2023', edition: null, date_text: 'Saturday 16 September 2023',
      venue: 'SkyCity Theatre, Auckland',
      summary: 'Twenty-two contestants competed in an evening of music, dance, talent and humour. Pooja Patel, a Chartered Accountant from Auckland, won the crown.',
      vimeo_ids: ['866334930', '856324435', '828174499'], cover_image: '/images/gallery/2023/01.webp', published: true,
    },
    {
      year: 2022, title: 'Miss IndiaNZ 2022', edition: '20 years of Kiwi-Indian elegance', date_text: 'October 2022',
      venue: 'SkyCity Theatre, Auckland',
      summary: 'Organised by Rhythm House, the 2022 edition celebrated two decades of Kiwi-Indian elegance and homegrown talent.',
      vimeo_ids: [], cover_image: '/images/gallery/2022/01.webp', published: true,
    },
  ],
  winners: [
    { id: 'w24-1', year: 2024, title: 'Miss IndiaNZ', name: 'Noor Randhawa', city: null, photo: '/images/site/winner-2024.webp', story: null, featured: true, sort: 0 },
    { id: 'w24-2', year: 2024, title: '1st Runner-up', name: 'Zeenat Azad', city: null, photo: '/images/contestants/2024/zeenat-azad.webp', story: null, featured: false, sort: 1 },
    { id: 'w24-3', year: 2024, title: '2nd Runner-up', name: 'Ambika Krishnamoorthy', city: null, photo: '/images/contestants/2024/ambika-krishnamoorthy.webp', story: null, featured: false, sort: 2 },
    { id: 'w24-4', year: 2024, title: '2nd Runner-up', name: 'Sharon Verma', city: null, photo: '/images/contestants/2024/sharon-verma.webp', story: null, featured: false, sort: 3 },
    { id: 'w24-5', year: 2024, title: 'Miss Personality', name: 'Yajna Singh', city: null, photo: null, story: null, featured: false, sort: 4 },
    { id: 'w24-6', year: 2024, title: 'Miss Beautiful Hair & Miss Popular', name: 'Risha Sapaliga', city: null, photo: null, story: null, featured: false, sort: 5 },
    { id: 'w24-7', year: 2024, title: 'Miss Potential Model', name: 'Amrit Kaur', city: null, photo: null, story: null, featured: false, sort: 6 },
    { id: 'w24-8', year: 2024, title: 'Miss Friendship', name: 'Vandana Patel', city: null, photo: null, story: null, featured: false, sort: 7 },
    { id: 'w24-9', year: 2024, title: 'Miss Talent', name: 'Vaishnavi Manatkar', city: null, photo: null, story: null, featured: false, sort: 8 },
    { id: 'w24-10', year: 2024, title: 'Miss Photogenic', name: 'Carolin Biju', city: null, photo: null, story: null, featured: false, sort: 9 },
    { id: 'w23-1', year: 2023, title: 'Miss IndiaNZ', name: 'Pooja Patel', city: 'Auckland', photo: '/images/site/winner-2023.webp', story: 'A Chartered Accountant from Auckland, Pooja also won Miss Friendship, voted by her fellow contestants.', featured: true, sort: 0 },
    { id: 'w23-2', year: 2023, title: '1st Runner-up', name: 'Manvika Seth', city: 'Auckland', photo: '/images/contestants/2023/manvika-seth.webp', story: null, featured: false, sort: 1 },
    { id: 'w23-3', year: 2023, title: '2nd Runner-up', name: 'Ann Maria Alex', city: 'Auckland', photo: '/images/contestants/2023/ann-maria-alex.webp', story: null, featured: false, sort: 2 },
    { id: 'w23-4', year: 2023, title: 'Miss Photogenic', name: 'Noor Diwan', city: 'Auckland', photo: null, story: null, featured: false, sort: 3 },
    { id: 'w23-5', year: 2023, title: 'Miss Popular & Miss Talent', name: 'Chinnumol Jose', city: 'Palmerston North', photo: null, story: null, featured: false, sort: 4 },
    { id: 'w23-6', year: 2023, title: 'Miss Beautiful Hair', name: 'Nishithini Veeranah', city: 'Auckland', photo: null, story: null, featured: false, sort: 5 },
    { id: 'w23-7', year: 2023, title: 'Miss Potential Model', name: 'Ann Mary Roni', city: 'Hamilton', photo: null, story: null, featured: false, sort: 6 },
  ],
  contestants: [
    ...c(2024, ['Noor Randhawa', 'Zeenat Azad', 'Ambika Krishnamoorthy', 'Sharon Verma', 'Yajna Singh', 'Risha Sapaliga', 'Amrit Kaur', 'Vandana Patel', 'Vaishnavi Manatkar', 'Carolin Biju', 'Angella Gogna', 'Aparna Chempothinkal', 'Daksha Thakur', 'Gurneet Kaur', 'Karan Randhawa', 'Mannat Sareen', 'Mitangi Patel', 'Reena Goyal', 'Shruti Chadha', 'Sindhu Kalamraju']),
    ...c(2023, ['Pooja Patel', 'Manvika Seth', 'Ann Maria Alex', 'Anika Mulye', 'Ann Mary Roni', 'Chinnumol Jose', 'Gayathri Jayapal', 'Kanika Dua', 'Khushi Kapoor', 'Komal Sarpal', 'Maanvi Sami', 'Nidhi Sharma', 'Nishithini Veeranah', 'Noor Diwan', 'Riya Francis', 'Shaina Kiran', 'Sanshi Baweja', 'Sargam Polra', 'Shereen Bakshi', 'Sonia Ramani', 'Sia Kher', 'Vaishnavi Govindraj']),
  ],
  people: [
    { id: 'p1', kind: 'team', year: null, name: 'Dharmesh Parikh', role: 'Event Producer', photo: '/images/people/dharmesh-parikh.webp', sort: 1,
      bio: 'Founder of Rhythm House (2002) and producer of every Miss IndiaNZ since it began. Dharmesh has been Programme Director of the Auckland Diwali Festival since 2002, produced content for the Indian Premier League, and was line producer on the Bollywood feature "Players Go for Gold".' },
    { id: 'p2', kind: 'team', year: null, name: 'Swapna Joshi', role: 'Creative Director & Co-producer', photo: '/images/people/swapna-joshi.webp', sort: 2,
      bio: 'Creative director of Miss IndiaNZ since 2002 and co-producer of the event. Swapna leads contestant communication and curates the music for the catwalk.' },
    { id: 'p3', kind: 'team', year: null, name: 'Hemant Parikh', role: 'Master of Ceremonies & Mentor', photo: '/images/people/hemant-parikh.webp', sort: 3,
      bio: 'Radio Tarana host since its inception and the main MC of every Miss IndiaNZ since 2002. Hemant has interviewed Bollywood stars at award ceremonies around the world.' },
    { id: 'p4', kind: 'judge', year: 2024, name: 'Mahima Shukla-Chopra', role: 'Judge', photo: '/images/people/mahima-shukla-chopra.webp', sort: 1,
      bio: 'Founder of Desibeat, New Zealand\'s leading Bollywood dance school, and a Paediatric Emergency Nurse Specialist at Starship Hospital. A Miss IndiaNZ 2008 finalist.' },
    { id: 'p5', kind: 'judge', year: 2024, name: 'Duane Evans', role: 'Judge', photo: '/images/people/duane-evans.webp', sort: 2,
      bio: 'Award-winning hair stylist, make-up artist and model who contributed to NZ Fashion Week 2023 and has taught deportment at leading New Zealand model agencies.' },
    { id: 'p6', kind: 'judge', year: 2023, name: 'Nirang Desai', role: 'Judge', photo: '/images/people/nirang-desai.webp', sort: 1,
      bio: 'Former Head of Percept Picture Company, Mumbai, behind films including "Malamaal Weekly", "Dhol" and "Traffic Signal".' },
    { id: 'p7', kind: 'judge', year: 2023, name: 'Maria Siayngco', role: 'Judge', photo: '/images/people/maria-siayngco.webp', sort: 2,
      bio: 'Finance professional, certified photographer and stylist who holds New Zealand licences for several international pageants.' },
    { id: 'p8', kind: 'judge', year: 2023, name: 'Parita Pathak-Bose', role: 'Judge', photo: '/images/people/parita-pathak-bose.webp', sort: 3,
      bio: 'Senior Media Specialist at NZME and the force behind SDANZ, Wellington\'s Kathak, folk and Bollywood dance school.' },
    { id: 'p9', kind: 'alumni', year: 2008, name: 'Mahima Shukla-Chopra', role: 'Miss IndiaNZ 2008 finalist', photo: '/images/people/mahima-shukla-chopra.webp', sort: 1,
      bio: 'Went on to found Desibeat, teaching more than 130 dancers every week, to judge Miss Teen NZ and ASB Polyfest, and to a nursing career at Starship Hospital. She now sits on the Miss IndiaNZ judging panel.' },
  ],
  gallery: [
    ...g('2025', 19), ...g('2024', 10), ...g('2023', 12), ...g('2022', 8), ...g('archive', 11, { 1: 'Miss IndiaNZ 2015' }),
  ],
  sponsors: [
    ['Spectrum Legal', 'Presenting partner', null],
    ['Malabar Gold & Diamonds', 'Co-presenting partner', null],
    ['Mai Trip', 'Travel partner', null],
    ['Tashi Events', 'Powered by', null], ['Ria Money Transfer', 'Powered by', null],
    ['Sports, Recreation & Outdoors Trust', 'Powered by', null], ['VJ Associates', 'Powered by', null],
    ['Bank of India', 'Supporter', null], ['Barfoot & Thompson', 'Supporter', null],
    ['Auckland Indian Sweets & Snacks', 'Supporter', null], ['Desi Threads', 'Supporter', null],
    ['RVS', 'Supporter', null], ['VRL Civil Consultants', 'Supporter', null], ['Aroha Autos', 'Supporter', null],
    ['Link Finance & Mortgage', 'Supporter', null], ['CFL Events', 'Supporter', null], ['Work Threads', 'Supporter', null],
    ['Auckland Indian Association', 'Supporter', null], ['Aariaa Events', 'Supporter', null],
    ['Indian Newslink', 'Media partner', null], ['Radio Tarana', 'Media partner', null],
    ['Forum Films', 'Media partner', null], ['NZB News', 'Media partner', null],
  ].map(([name, tier, website], i) => ({
    id: `s${i}`, name: name as string, tier: tier as string, logo_url: null, website: website as string | null,
    season: 2025, active: true, sort: i,
  })),
};
