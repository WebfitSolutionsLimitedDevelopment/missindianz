export type Settings = {
  season: number;
  applicationsOpen: boolean;
  announcement: { eyebrow: string; title: string; body: string; ctaLabel: string };
  heroVimeoId: string | null;
  highlightsVimeoId: string | null;
  instagramHandle: string;
  instagramPosts: string[];
  sponsorshipProposalUrl: string | null;
  mispUrl: string | null;
  contactEmail: string;
  contactPhone: string;
};
export type KeyDate = { id: string; season: number; label: string; date_text: string; sort: number };
export type Fee = { id: string; season: number; label: string; amount_text: string; note: string | null; sort: number };
export type EventYear = {
  year: number; title: string; edition: string | null; date_text: string | null; venue: string | null;
  summary: string | null; vimeo_ids: string[]; cover_image: string | null; published: boolean;
};
export type Winner = {
  id: string; year: number; title: string; name: string; city: string | null; photo: string | null;
  story: string | null; featured: boolean; sort: number;
};
export type Contestant = { id: string; year: number; name: string; photo: string | null; sort: number };
export type Person = {
  id: string; kind: 'team' | 'judge' | 'alumni'; year: number | null; name: string; role: string | null;
  bio: string | null; photo: string | null; sort: number;
};
export type GalleryImage = { id: string; year: string; image_url: string; caption: string | null; sort: number };
export type Sponsor = {
  id: string; name: string; tier: string; logo_url: string | null; website: string | null;
  season: number | null; active: boolean; sort: number;
};
export type SiteData = {
  settings: Settings; dates: KeyDate[]; fees: Fee[]; events: EventYear[]; winners: Winner[];
  contestants: Contestant[]; people: Person[]; gallery: GalleryImage[]; sponsors: Sponsor[];
};
