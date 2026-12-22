import { getSettings } from "../i18n/settings";

// The sample vacations are named after countries as well as cities. For a country,
// search flights to its main airport city.
const AIRPORTS: Record<string, string> = {
  greece: "ATH",
  france: "PAR",
  italy: "ROM",
  egypt: "CAI",
  denmark: "CPH",
  china: "BJS",
};

// A Google Flights search from Tel Aviv with the dates already filled in.
// It's a plain link: no API, no key and nothing is booked from this site.
export const flightsUrl = (destination: string, start: string, end: string) => {
  const place = AIRPORTS[destination.trim().toLowerCase()] ?? destination.trim();
  const query = `Flights to ${place} from TLV on ${start.slice(0, 10)} through ${end.slice(0, 10)}`;
  const { language, currency } = getSettings();
  return `https://www.google.com/travel/flights?q=${encodeURIComponent(query)}&curr=${currency}&hl=${language}`;
};
