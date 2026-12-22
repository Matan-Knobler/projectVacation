import { daysBetween, daysOffNeeded, holidayOn, isWorkday, longestBreaks } from "./daysOff";
import { flightsUrl } from "./flights";

// Closed days in Israel by year, from Hebcal (hebcal.com, CC BY 4.0)
const HEBCAL: Record<number, string> = {
  2026: "04-02 04-08 04-22 05-22 09-12 09-13 09-21 09-26 10-03",
  2027: "04-22 04-28 05-12 06-11 10-02 10-03 10-11 10-16 10-23",
  2028: "04-11 04-17 05-02 05-31 09-21 09-22 09-30 10-05 10-12",
  2029: "03-31 04-06 04-19 05-20 09-10 09-11 09-19 09-24 10-01",
  2030: "04-18 04-24 05-08 06-07 09-28 09-29 10-07 10-12 10-19",
  2031: "04-08 04-14 04-29 05-28 09-18 09-19 09-27 10-02 10-09",
  2032: "03-27 04-02 04-15 05-16 09-06 09-07 09-15 09-20 09-27",
  2033: "04-14 04-20 05-04 06-03 09-24 09-25 10-03 10-08 10-15",
  2034: "04-04 04-10 04-25 05-24 09-14 09-15 09-23 09-28 10-05",
  2035: "04-24 04-30 05-15 06-13 10-04 10-05 10-13 10-18 10-25",
  2036: "04-12 04-18 05-01 06-01 09-22 09-23 10-01 10-06 10-13",
  2037: "03-31 04-06 04-21 05-20 09-10 09-11 09-19 09-24 10-01",
  2038: "04-20 04-26 05-11 06-09 09-30 10-01 10-09 10-14 10-21",
  2039: "04-09 04-15 04-28 05-29 09-19 09-20 09-28 10-03 10-10",
  2040: "03-29 04-04 04-18 05-18 09-08 09-09 09-17 09-22 09-29",
  2041: "04-16 04-22 05-07 06-05 09-26 09-27 10-05 10-10 10-17",
  2042: "04-05 04-11 04-24 05-25 09-15 09-16 09-24 09-29 10-06",
  2043: "04-25 05-01 05-14 06-14 10-05 10-06 10-14 10-19 10-26",
  2044: "04-12 04-18 05-03 06-01 09-22 09-23 10-01 10-06 10-13",
  2045: "04-02 04-08 04-20 05-22 09-12 09-13 09-21 09-26 10-03",
};

describe("holidays", () => {
  it.each(Object.keys(HEBCAL).map(Number))("match Hebcal for %i", (year) => {
    const ours = daysBetween(`${year}-01-01`, `${year}-12-31`).filter(holidayOn);
    expect(ours.map((day) => day.slice(5)).join(" ")).toBe(HEBCAL[year]);
  });
});

describe("days off needed", () => {
  it("doesn't count Friday, Shabbat and holidays", () => {
    // Thu Passover, Fri, Sat, Sun-Tue at work, Wed last day of Passover
    expect(daysOffNeeded("2027-04-22", "2027-04-28")).toBe(3);
  });

  it("counts Friday for people who work on it", () => {
    expect(isWorkday("2027-04-23")).toBe(false);
    expect(isWorkday("2027-04-23", true)).toBe(true);
    expect(daysOffNeeded("2027-04-22", "2027-04-28", true)).toBe(4);
  });
});

describe("longest breaks", () => {
  const from = "2026-12-22";

  it("finds 10 days around Passover 2027 for 4 days off", () => {
    expect(longestBreaks({ daysOff: 4, from })[0]).toEqual({
      start: "2027-04-22",
      end: "2027-05-01",
      length: 10,
      holidays: ["Passover", "Last day of Passover"],
    });
  });

  it.each([1, 2, 3, 5, 8, 10])("costs exactly %i days off, without overlaps", (daysOff) => {
    const breaks = longestBreaks({ daysOff, from });
    expect(breaks.length).toBeGreaterThan(0);
    breaks.forEach((b) => expect(daysOffNeeded(b.start, b.end)).toBe(daysOff));
    const byDate = [...breaks].sort((a, b) => a.start.localeCompare(b.start));
    byDate.slice(1).forEach((b, i) => expect(b.start > byDate[i].end).toBe(true));
  });

  it("never flies on Yom Kippur", () => {
    for (let daysOff = 1; daysOff <= 10; daysOff++) {
      longestBreaks({ daysOff, from, limit: 50 }).forEach((b) => {
        expect(holidayOn(b.start)).not.toBe("Yom Kippur");
        expect(holidayOn(b.end)).not.toBe("Yom Kippur");
      });
    }
  });

  it("keeps to the chosen months", () => {
    const summer = longestBreaks({ daysOff: 5, from, months: [6, 7, 8] });
    summer.forEach((b) => expect(["06", "07", "08"]).toContain(b.start.slice(5, 7)));
  });
});

describe("flights link", () => {
  it("fills in the route and the dates", () => {
    const query = new URL(flightsUrl("Greece", "2027-04-22", "2027-05-01")).searchParams.get("q");
    expect(query).toBe("Flights to ATH from TLV on 2027-04-22 through 2027-05-01");
  });
});
