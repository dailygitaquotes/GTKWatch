import { RENT_EXPIRY_DAYS, SAMPLE_DATA } from '../config';
import type { Business, CivicPost, RentListing, Service, ModerationStatus, Spotlight, TownStatus, UtilityStatus } from '../types';
import { moveToNextRun } from '../utils/townStatus';
import civicJson from './civic.json';
import entrepreneursJson from './entrepreneurs.json';
import rentJson from './rent.json';
import servicesJson from './services.json';
import spotlightJson from './spotlight.json';
import nh10Json from './nh10_status.json';
import utilityJson from './utility_status.json';

// The only place that reads the JSON. Swap these for API calls later.
const isApproved = (row: { status: ModerationStatus }) => row.status === 'approved';

const nh10Row = nh10Json as TownStatus;
export const nh10Status: TownStatus =
  SAMPLE_DATA && nh10Row.plannedClosure
    ? { ...nh10Row, plannedClosure: moveToNextRun(nh10Row.plannedClosure, Date.now()) }
    : nh10Row;
export const utilityStatus = utilityJson as UtilityStatus[];
export const civicPosts = (civicJson as CivicPost[])
  .filter(isApproved)
  .sort((a, b) => a.minutesAgo - b.minutesAgo);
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
