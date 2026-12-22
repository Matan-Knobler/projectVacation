import { useSyncExternalStore } from "react";
import en, { Strings } from "./en";
import he from "./he";

// The visitor's language and currency. Kept in this browser, and Hebrew with
// shekels until something else is chosen.
export type Language = "he" | "en";
export type Currency = "ILS" | "USD";
type Settings = { language: Language; currency: Currency };

// Prices are saved in dollars. A fixed rate is enough for sample prices, and the
// site doesn't depend on one more service. Updated by hand (December 22, 2026).
export const SHEKELS_PER_DOLLAR = 3.32;

const KEY = "settings";
const STRINGS: Record<Language, Strings> = { he, en };

const load = (): Settings => {
  const settings: Settings = { language: "he", currency: "ILS" };
  try {
    const saved = JSON.parse(localStorage.getItem(KEY) ?? "{}");
    if (saved.language === "en") settings.language = "en";
    if (saved.currency === "USD") settings.currency = "USD";
  } catch {
    // Storage is blocked or damaged: use the defaults
  }
  return settings;
};

let current = load();
const listeners = new Set<() => void>();

// Tells the browser (and screen readers) the language, and turns the page around for Hebrew
const applyToPage = () => {
  document.documentElement.lang = current.language;
  document.documentElement.dir = current.language === "he" ? "rtl" : "ltr";
};
applyToPage();

export const changeSettings = (change: Partial<Settings>) => {
  current = { ...current, ...change };
  applyToPage();
  try {
    localStorage.setItem(KEY, JSON.stringify(current));
  } catch {
    // Not saved, but it still works until the page is closed
  }
  listeners.forEach((listener) => listener());
};

export const getSettings = () => current;

// For code outside components, like toasts. Components use useSettings.
export const strings = () => STRINGS[current.language];

const subscribe = (listener: () => void) => {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
};

// const { t, language, currency } = useSettings();  t.logIn is "Log in" or "כניסה"
export const useSettings = () => {
  const settings = useSyncExternalStore(subscribe, getSettings);
  return { ...settings, t: STRINGS[settings.language] };
};
