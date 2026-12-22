// Works out how many days off work a trip costs in Israel, and which dates give
// the longest break for a given number of days off. Runs only in the browser.
//
// All dates are "YYYY-MM-DD" strings, and the arithmetic is in UTC, so a change
// of clock or time zone can't move a date by a day.

const DAY = 86_400_000;
const toDate = (iso: string) => new Date(`${iso}T00:00:00Z`);

export const addDays = (iso: string, days: number) =>
  new Date(toDate(iso).getTime() + days * DAY).toISOString().slice(0, 10);

// 0 = Sunday ... 6 = Saturday
export const weekday = (iso: string) => toDate(iso).getUTCDay();

export const daysBetween = (start: string, end: string) => {
  const days: string[] = [];
  for (let day = start; day <= end; day = addDays(day, 1)) days.push(day);
  return days;
};

// Every browser knows the Hebrew calendar, so no holiday list has to be updated each year
const hebrewCalendar = new Intl.DateTimeFormat("en-u-ca-hebrew", {
  day: "numeric",
  month: "long",
  timeZone: "UTC",
});

const hebrewDate = (iso: string) => {
  const parts = hebrewCalendar.formatToParts(toDate(iso));
  const get = (type: string) => parts.find((part) => part.type === type)?.value ?? "";
  return { month: get("month"), day: Number(get("day")) };
};

// The days most workplaces in Israel are closed
const HOLIDAYS: Record<string, string> = {
  "Tishri 1": "Rosh Hashanah",
  "Tishri 2": "Rosh Hashanah",
  "Tishri 10": "Yom Kippur",
  "Tishri 15": "Sukkot",
  "Tishri 22": "Simchat Torah",
  "Nisan 15": "Passover",
  "Nisan 21": "Last day of Passover",
  "Sivan 6": "Shavuot",
};

// Independence Day is 5 Iyar, but by law it moves when that would put it, or
// Memorial Day before it, next to Shabbat. It ends up on Tuesday, Wednesday or Thursday.
const isIndependenceDay = (day: number, dayOfWeek: number) =>
  (day === 5 && dayOfWeek === 3) || // Wednesday: as planned
  (day === 6 && dayOfWeek === 2) || // 5 Iyar was a Monday: moved to Tuesday
  ((day === 3 || day === 4) && dayOfWeek === 4); // it was a Friday or Shabbat: moved to Thursday

const cache = new Map<string, string | undefined>();

export const holidayOn = (iso: string): string | undefined => {
  if (!cache.has(iso)) {
    const { month, day } = hebrewDate(iso);
    const name =
      month === "Iyar" && isIndependenceDay(day, weekday(iso))
        ? "Independence Day"
        : HOLIDAYS[`${month} ${day}`];
    cache.set(iso, name);
  }
  return cache.get(iso);
};

export const isWorkday = (iso: string, worksFridays = false) =>
  weekday(iso) <= (worksFridays ? 5 : 4) && !holidayOn(iso);

// How many days off work a trip costs, counting both the first and the last day
export const daysOffNeeded = (start: string, end: string, worksFridays = false) =>
  daysBetween(start, end).filter((day) => isWorkday(day, worksFridays)).length;

export interface Break {
  start: string;
  end: string;
  length: number; // days in a row
  holidays: string[];
}

interface BreakOptions {
  daysOff: number;
  from: string; // first possible day
  months?: number[]; // 1-12, only breaks that start in these months
  worksFridays?: boolean;
  limit?: number;
}

const HORIZON = 365; // look a year ahead
const LONGEST = 30;

// There are no flights to or from Israel on Yom Kippur
const canFlyOn = (iso: string) => holidayOn(iso) !== "Yom Kippur";

// The longest breaks that cost exactly this many days off, longest first,
// without two breaks that overlap.
export const longestBreaks = ({ daysOff, from, months, worksFridays = false, limit = 5 }: BreakOptions): Break[] => {
  const days = daysBetween(from, addDays(from, HORIZON + LONGEST));
  const works = days.map((day) => isWorkday(day, worksFridays));
  // A free day right before or after belongs to the break too, so it isn't a real edge
  const isEdge = (i: number) => i < 0 || i >= days.length || works[i] || !canFlyOn(days[i]);

  const found: Break[] = [];
  for (let first = 0; first < HORIZON; first++) {
    if (!isEdge(first - 1) || !canFlyOn(days[first])) continue;
    if (months && !months.includes(Number(days[first].slice(5, 7)))) continue;

    let cost = 0;
    for (let last = first; last < first + LONGEST; last++) {
      if (works[last]) cost++;
      if (cost > daysOff) break;
      if (cost === daysOff && isEdge(last + 1) && canFlyOn(days[last])) {
        const holidays = days.slice(first, last + 1).map(holidayOn).filter((name): name is string => !!name);
        found.push({
          start: days[first],
          end: days[last],
          length: last - first + 1,
          holidays: Array.from(new Set(holidays)),
        });
      }
    }
  }

  found.sort(
    (a, b) => b.length - a.length || b.holidays.length - a.holidays.length || a.start.localeCompare(b.start)
  );
  const picked: Break[] = [];
  for (const option of found) {
    if (picked.length === limit) break;
    if (picked.every((other) => option.end < other.start || option.start > other.end)) picked.push(option);
  }
  return picked;
};
