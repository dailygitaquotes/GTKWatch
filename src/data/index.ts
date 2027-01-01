import { RENT_EXPIRY_DAYS } from '../config';
import type { Business, CivicPost, Helpline, Holiday, RentListing, Service, ModerationStatus, Spotlight, TownStatus, UtilityStatus } from '../types';
import { minutesSince } from '../utils/format';
import civicJson from './civic.json';
import entrepreneursJson from './entrepreneurs.json';
import helplinesJson from './helplines.json';
import rentJson from './rent.json';
import servicesJson from './services.json';
import spotlightJson from './spotlight.json';
import holidaysJson from './holidays.json';
import localPagesJson from './local_pages.json';
import nh10Json from './nh10_status.json';
import utilityJson from './utility_status.json';

// The only place that reads the JSON. Swap these for API calls later.
const isApproved = (row: { status: ModerationStatus }) => row.status === 'approved';

export const nh10Status = nh10Json as TownStatus;
export const utilityStatus = utilityJson as UtilityStatus[];
export const localPages: { label: string; url: string }[] = localPagesJson;
/**
 * Sikkim Home Department notification 107/Home/2026, 13 October 2026.
 * It covers 2027 and the first days of January 2028.
 * Add next year's dates to holidays.json when the new almanac comes out.
 */
export const holidays = holidaysJson as Holiday[];
export const helplines = helplinesJson as Helpline[];

/** Age in minutes, for both dated posts and samples. */
export const postAge = (p: CivicPost) => (p.postedAt ? minutesSince(p.postedAt) : (p.minutesAgo ?? 0));

/** Real posts first, newest at the top. Expired ones are left out. */
export const getCivicPosts = (now = Date.now()): CivicPost[] =>
  (civicJson as CivicPost[])
    .filter((p) => isApproved(p) && (!p.expiresAt || Date.parse(p.expiresAt) > now))
    .sort((a, b) => Number(!!a.sample) - Number(!!b.sample) || postAge(a) - postAge(b));

export const services = (servicesJson as Service[]).filter(isApproved);
export const rentListings = (rentJson as RentListing[])
  .filter((r) => isApproved(r) && r.daysAgo < RENT_EXPIRY_DAYS)
  .sort((a, b) => a.daysAgo - b.daysAgo);
export const businesses = (entrepreneursJson as Business[]).filter(isApproved);

const DAY_MS = 24 * 60 * 60 * 1000;
const IST_OFFSET_MS = 5.5 * 60 * 60 * 1000;

/** Picks the week's featured maker. Changes every Monday, Gangtok time. */
export function getWeeklySpotlight(now = Date.now()): { business: Business; spotlight: Spotlight } | null {
  const list = spotlightJson as Spotlight[];
  const day = Math.floor((now + IST_OFFSET_MS) / DAY_MS);
  const week = Math.floor((day - 4) / 7); // 5 Jan 1970 (day 4) was a Monday
  const spotlight = list[week % list.length];
  const business = businesses.find((b) => b.id === spotlight?.businessId);
  return spotlight && business ? { business, spotlight } : null;
}
