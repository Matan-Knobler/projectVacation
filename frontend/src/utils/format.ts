import { getSettings, SHEKELS_PER_DOLLAR } from "../i18n/settings";
import { Vacation } from "../models/Vacation";

// "new york " -> "New York" (destinations are stored in mixed case)
export const destinationName = (destination: string) =>
  destination.trim().replace(/\b\w/g, (letter) => letter.toUpperCase());

type Texts = Pick<Vacation, "destination" | "description" | "destinationHe" | "descriptionHe">;

// The name and description in the visitor's language, or in English if there is no Hebrew one
export const nameOf = (vacation: Texts) =>
  (getSettings().language === "he" && vacation.destinationHe) || destinationName(vacation.destination || "");
export const descriptionOf = (vacation: Texts) =>
  (getSettings().language === "he" && vacation.descriptionHe) || vacation.description;

// Prices are saved in dollars. In shekels they are approximate, so they are rounded to tens.
export const formatPrice = (dollars: number) =>
  getSettings().currency === "ILS"
    ? `₪${(Math.round((dollars * SHEKELS_PER_DOLLAR) / 10) * 10).toLocaleString("en-US")}`
    : `$${dollars.toLocaleString("en-US")}`;

// "2027-07-31" -> "31 Jul 2027" or "31 ביולי 2027"
export const dateFormat = (date: string) => {
  const [year, month, day] = date.slice(0, 10).split("-").map(Number);
  const hebrew = getSettings().language === "he";
  return new Date(year, month - 1, day).toLocaleDateString(hebrew ? "he-IL" : "en-GB", {
    day: "numeric",
    month: hebrew ? "long" : "short",
    year: "numeric",
  });
};

// Today as "YYYY-MM-DD" in the visitor's time zone, to compare with dates as plain text
export const today = () => new Date().toLocaleDateString("en-CA");
