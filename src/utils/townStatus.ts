import type { PlannedClosure, StatusLevel, TownStatus } from '../types';

export type ShownLevel = StatusLevel | 'Not updated';

const IST_MS = 5.5 * 60 * 60 * 1000;
const DAY_MS = 24 * 60 * 60 * 1000;
const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

// Everything is shown in Indian time, whatever the phone is set to.
const ist = (ms: number) => new Date(ms + IST_MS);
const istDay = (ms: number) => Math.floor((ms + IST_MS) / DAY_MS);

function clock(ms: number): string {
  const d = ist(ms);
  const h = d.getUTCHours();
  const m = d.getUTCMinutes();
  return `${h % 12 || 12}${m ? `:${String(m).padStart(2, '0')}` : ''} ${h < 12 ? 'AM' : 'PM'}`;
}

function dayName(ms: number, now: number): string {
  const diff = istDay(ms) - istDay(now);
  if (diff === 0) return ist(ms).getUTCHours() >= 18 ? 'tonight' : 'today';
  if (diff === 1) return 'tomorrow';
  const d = ist(ms);
  return `${d.getUTCDate()} ${MONTHS[d.getUTCMonth()]}`;
}

/** Returns null once the closure is over, so it disappears by itself. */
export function describeClosure(c: PlannedClosure, now: number): { active: boolean; text: string } | null {
  const start = Date.parse(c.startsAt);
  const end = Date.parse(c.endsAt);
  if (!(end > now)) return null;
  if (start <= now) {
    const day = istDay(end) === istDay(now) ? '' : ` ${dayName(end, now)}`;
    return { active: true, text: `Closed now until ${clock(end)}${day}, ${c.stretch}` };
  }
  // An overnight closure reads naturally as "8 PM to 7 AM"; longer ones need the end date.
  const endDay = end - start > DAY_MS ? ` ${dayName(end, now)}` : '';
  return { active: false, text: `Closed ${dayName(start, now)}, ${clock(start)} to ${clock(end)}${endDay}, ${c.stretch}` };
}

/** Works out what to show. An old status is never shown as if it were current. */
export function resolveStatus(
  status: TownStatus,
  now: number,
  staleHours: number,
): { level: ShownLevel; note: string; closure: string | null } {
  const closure = status.plannedClosure ? describeClosure(status.plannedClosure, now) : null;
  if (closure?.active) return { level: 'Blocked', note: closure.text, closure: null };
  if (status.updatedMinutesAgo >= staleHours * 60) {
    return { level: 'Not updated', note: `Please check. Last known: ${status.level}`, closure: closure?.text ?? null };
  }
  return { level: status.level, note: status.note, closure: closure?.text ?? null };
}

/** Sample data only: moves a closure to its next run, so the preview always has one. */
export function moveToNextRun(c: PlannedClosure, now: number): PlannedClosure {
  const end = Date.parse(c.endsAt);
  const shift = Math.ceil((now - end + 1) / DAY_MS) * DAY_MS;
  return {
    ...c,
    startsAt: new Date(Date.parse(c.startsAt) + shift).toISOString(),
    endsAt: new Date(end + shift).toISOString(),
  };
}
