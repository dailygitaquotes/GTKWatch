export const LOCALITIES = [
  'MG Marg',
  'Tadong',
  'Deorali',
  'Sichey',
  'Arithang',
  'Development Area',
  'Vajra',
] as const;
export type Locality = (typeof LOCALITIES)[number];
export type LocalityFilter = 'All' | Locality;

/** Posts that concern the whole town show up under every locality. */
export const CITY_WIDE = 'All Gangtok';
export type PostLocality = Locality | typeof CITY_WIDE;

/** Lists only show 'approved' rows. A moderator changes this once there is a backend. */
export type ModerationStatus = 'pending' | 'approved' | 'rejected';

// ---------- Civic ----------
export type StatusLevel = 'Clear' | 'Slow' | 'Alert' | 'Blocked';

/** Dates look like 2026-12-31T20:00:00+05:30 (+05:30 is Indian time). */
export interface PlannedClosure {
  stretch: string;
  startsAt: string;
  endsAt: string;
}

/** One row per service. NH10 is the single row with id "nh10_status". */
export interface TownStatus {
  id: 'nh10_status' | 'power' | 'water';
  level: StatusLevel;
  note: string;
  /** null until someone enters a real update. The app then shows "Not updated". */
  updatedAt: string | null;
  plannedClosure?: PlannedClosure | null;
}
export interface UtilityStatus extends TownStatus {
  label: string;
}

export const NH10_LEVELS = ['Clear', 'Slow', 'Blocked'] as const;
export type Nh10Level = (typeof NH10_LEVELS)[number];
export const NH10_HOTSPOTS = ['Rangpo', 'Singtam', 'Ranipool', '29th Mile', 'Likhubhir', 'Sevoke'] as const;
export type Nh10Hotspot = (typeof NH10_HOTSPOTS)[number];

export interface Nh10Report {
  id: string;
  level: Nh10Level;
  hotspot: Nh10Hotspot;
  note: string;
  createdAt: string;
  status: ModerationStatus;
}

export const CIVIC_CATEGORIES = ['Alerts', 'Lost & Found', 'Blood / Emergency', 'Events', 'Jobs'] as const;
export type CivicCategory = (typeof CIVIC_CATEGORIES)[number];

export interface CivicPost {
  id: string;
  category: CivicCategory;
  title: string;
  description: string;
  locality: PostLocality;
  /** Real posts have a date. Samples store an age instead, so they never look old. */
  postedAt?: string;
  minutesAgo?: number;
  /** The post disappears after this time. */
  expiresAt?: string;
  phone?: string;
  /** Where the news came from. Write our own short line and link to the original. */
  sourceName?: string;
  sourceUrl?: string;
  sample?: boolean;
  status: ModerationStatus;
}

/** Dates are plain YYYY-MM-DD. */
export interface Holiday {
  date: string;
  endDate?: string;
  name: string;
  /** Government staff may choose only one of these a year; offices stay open. */
  restricted?: boolean;
}

/** A headline from the Sikkim Express feed. */
export interface NewsItem {
  id: string;
  title: string;
  url: string;
  image: string;
  publishedAt: string;
}

export interface Helpline {
  label: string;
  phone: string;
}

// ---------- Services ----------
export const SERVICE_CATEGORIES = [
  'Plumbers',
  'Electricians',
  'Carpenters',
  'Painters',
  'Daily Help',
  'Mechanics',
  'Tech Repair',
  'Moving / Taxis',
  'Tutors',
] as const;
export type ServiceCategory = (typeof SERVICE_CATEGORIES)[number];

export interface Service {
  id: string;
  name: string;
  category: ServiceCategory;
  /** Singular, shown on the card and used in the WhatsApp message. */
  trade: string;
  locality: Locality;
  verified: boolean;
  note: string;
  phone: string;
  sample?: boolean;
  status: ModerationStatus;
}

// ---------- Rent ----------
export const RENT_CATEGORIES = ['Rooms / PGs', '1BHK', '2BHK', '3BHK', 'Shops', 'Parking'] as const;
export type RentCategory = (typeof RENT_CATEGORIES)[number];

export interface RentListing {
  id: string;
  title: string;
  category: RentCategory;
  pricePerMonth: number;
  locality: Locality;
  furnished: boolean;
  /** true = posted by the owner, false = through a broker */
  byOwner: boolean;
  water: string;
  parking: string;
  daysAgo: number;
  phone: string;
  sample?: boolean;
  status: ModerationStatus;
}

// ---------- Entrepreneurs ----------
export const BUSINESS_CATEGORIES = [
  'Home Kitchens & Bakers',
  'Handmade & Craft',
  'Cafes & Homestays',
  'Tours & Rentals',
  'Creative Services',
] as const;
export type BusinessCategory = (typeof BUSINESS_CATEGORIES)[number];

export interface Business {
  id: string;
  name: string;
  category: BusinessCategory;
  pitch: string;
  locality: Locality;
  hours: string;
  tag?: 'Pop-Up' | 'New Launch';
  phone: string;
  /** Instagram handle without the @ */
  instagram?: string;
  sample?: boolean;
  status: ModerationStatus;
}

export interface Spotlight {
  businessId: string;
  maker: string;
  story: string;
}

// ---------- Post ----------
export const SUBMISSION_CATEGORIES = [
  'Services',
  'Rent',
  'Civic Alert',
  'Local Entrepreneur',
  'Buy & Sell',
] as const;
export type SubmissionCategory = (typeof SUBMISSION_CATEGORIES)[number];

export interface SubmissionDraft {
  category: SubmissionCategory;
  title: string;
  locality: PostLocality | null;
  phone: string;
  description: string;
  price: string;
  /** Saved photo names, see utils/photos.ts. Missing in older drafts. */
  photos?: string[];
}

export interface Submission {
  id: string;
  category: SubmissionCategory;
  title: string;
  locality: PostLocality;
  phone: string;
  description: string;
  price?: number;
  photos?: string[];
  createdAt: string;
  status: ModerationStatus;
}

export type BookmarkKind = 'service' | 'rent' | 'business';
