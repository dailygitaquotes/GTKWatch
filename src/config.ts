/**
 * While true, the app is showing the made-up listings in src/data.
 * It adds a "Sample data" note on the Civic tab and to anything shared on
 * WhatsApp, so a pretend road or blood alert can't be mistaken for a real one.
 * Set to false once the JSON files hold real information.
 */
export const SAMPLE_DATA = true;

/**
 * Opened in the browser by "Official Updates". This is the Facebook page that
 * Sikkim Police links from its own website, https://police.sikkim.gov.in
 * The app only opens it. It never reads or copies posts.
 */
export const OFFICIAL_UPDATES_URL =
  'https://www.facebook.com/IT-Cell-Communications-Computers-Sikkim-Police-HQ-102672968891646/';

/** After this many hours without an update, a status pill turns grey: "Not updated". */
export const STATUS_STALE_HOURS = 12;

/** Rent listings disappear this many days after they were posted. */
export const RENT_EXPIRY_DAYS = 30;
