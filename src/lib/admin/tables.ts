// Field definitions for the generic content editor.
export type FieldType = 'text' | 'textarea' | 'number' | 'bool' | 'image' | 'list' | 'select';
export type Field = { name: string; label: string; type: FieldType; options?: string[]; required?: boolean; hint?: string };
export type TableDef = { table: string; title: string; key: string; orderBy: string; ascending?: boolean; listCols: string[]; fields: Field[]; groupBy?: string; hint?: string };

export const TABLES: Record<string, TableDef> = {
  dates: {
    table: 'missindianz_dates', title: 'Key dates', key: 'id', orderBy: 'sort', ascending: true, groupBy: 'season',
    hint: 'Only dates for the current season (set in Settings) are shown on the site. Use free text, e.g. "Saturday 12 June 2027" or "To be announced".',
    listCols: ['season', 'label', 'date_text', 'sort'],
    fields: [
      { name: 'season', label: 'Season', type: 'number', required: true },
      { name: 'label', label: 'Label', type: 'text', required: true },
      { name: 'date_text', label: 'Date', type: 'text', required: true },
      { name: 'sort', label: 'Order', type: 'number' },
    ],
  },
  fees: {
    table: 'missindianz_fees', title: 'Entry fees', key: 'id', orderBy: 'sort', ascending: true, groupBy: 'season',
    listCols: ['season', 'label', 'amount_text', 'sort'],
    fields: [
      { name: 'season', label: 'Season', type: 'number', required: true },
      { name: 'label', label: 'Label', type: 'text', required: true },
      { name: 'amount_text', label: 'Amount', type: 'text', required: true, hint: 'e.g. "$195 incl. GST" or "Free"' },
      { name: 'note', label: 'Note', type: 'textarea' },
      { name: 'sort', label: 'Order', type: 'number' },
    ],
  },
  events: {
    table: 'missindianz_events', title: 'Events by year', key: 'year', orderBy: 'year',
    listCols: ['cover_image', 'year', 'title', 'venue', 'published'],
    fields: [
      { name: 'year', label: 'Year', type: 'number', required: true },
      { name: 'title', label: 'Title', type: 'text', required: true },
      { name: 'edition', label: 'Edition', type: 'text', hint: 'e.g. "25th anniversary"' },
      { name: 'date_text', label: 'Date', type: 'text' },
      { name: 'venue', label: 'Venue', type: 'text' },
      { name: 'summary', label: 'Summary', type: 'textarea' },
      { name: 'vimeo_ids', label: 'Vimeo video IDs', type: 'list', hint: 'One per line. The number at the end of the Vimeo link.' },
      { name: 'cover_image', label: 'Cover image (landscape)', type: 'image' },
      { name: 'published', label: 'Show on website', type: 'bool' },
    ],
  },
  winners: {
    table: 'missindianz_winners', title: 'Winners & titles', key: 'id', orderBy: 'year', groupBy: 'year',
    hint: 'Tick "Featured" for the main Miss IndiaNZ winner so she appears on the home page. Use the "Story" field for achievements since winning.',
    listCols: ['photo', 'year', 'title', 'name', 'featured'],
    fields: [
      { name: 'year', label: 'Year', type: 'number', required: true },
      { name: 'title', label: 'Title', type: 'text', required: true, hint: 'Use exactly "Miss IndiaNZ" for the main winner.' },
      { name: 'name', label: 'Name', type: 'text', required: true },
      { name: 'city', label: 'City', type: 'text' },
      { name: 'photo', label: 'Photo (portrait)', type: 'image' },
      { name: 'story', label: 'Story / achievements', type: 'textarea' },
      { name: 'featured', label: 'Featured on home page', type: 'bool' },
      { name: 'sort', label: 'Order', type: 'number' },
    ],
  },
  contestants: {
    table: 'missindianz_contestants', title: 'Contestants', key: 'id', orderBy: 'year', groupBy: 'year',
    listCols: ['photo', 'year', 'name', 'sort'],
    fields: [
      { name: 'year', label: 'Year', type: 'number', required: true },
      { name: 'name', label: 'Name', type: 'text', required: true },
      { name: 'photo', label: 'Photo (portrait)', type: 'image' },
      { name: 'sort', label: 'Order', type: 'number' },
    ],
  },
  people: {
    table: 'missindianz_people', title: 'Team, judges & alumni', key: 'id', orderBy: 'kind', ascending: true,
    listCols: ['photo', 'kind', 'year', 'name', 'role'],
    fields: [
      { name: 'kind', label: 'Type', type: 'select', options: ['team', 'judge', 'alumni'], required: true },
      { name: 'year', label: 'Year (judges & alumni)', type: 'number' },
      { name: 'name', label: 'Name', type: 'text', required: true },
      { name: 'role', label: 'Role', type: 'text' },
      { name: 'bio', label: 'Bio', type: 'textarea' },
      { name: 'photo', label: 'Photo', type: 'image' },
      { name: 'sort', label: 'Order', type: 'number' },
    ],
  },
  sponsors: {
    table: 'missindianz_sponsors', title: 'Sponsors & partners', key: 'id', orderBy: 'sort', ascending: true,
    hint: 'Untick "Active" to hide a sponsor without deleting it. Tiers are shown in the order sponsors appear.',
    listCols: ['logo_url', 'name', 'tier', 'season', 'active', 'sort'],
    fields: [
      { name: 'name', label: 'Name', type: 'text', required: true },
      { name: 'tier', label: 'Tier', type: 'text', required: true, hint: 'e.g. Presenting partner, Supporter, Media partner' },
      { name: 'logo_url', label: 'Logo', type: 'image' },
      { name: 'website', label: 'Website', type: 'text' },
      { name: 'season', label: 'Season', type: 'number' },
      { name: 'active', label: 'Active', type: 'bool' },
      { name: 'sort', label: 'Order', type: 'number' },
    ],
  },
  gallery: {
    table: 'missindianz_gallery', title: 'Gallery photos', key: 'id', orderBy: 'year', groupBy: 'year',
    hint: 'Year is a number like 2027, or "archive" for earlier years. Use the bulk uploader above to add many photos at once.',
    listCols: ['image_url', 'year', 'caption', 'sort'],
    fields: [
      { name: 'year', label: 'Year', type: 'text', required: true },
      { name: 'image_url', label: 'Photo', type: 'image', required: true },
      { name: 'caption', label: 'Caption', type: 'text' },
      { name: 'sort', label: 'Order', type: 'number' },
    ],
  },
};
