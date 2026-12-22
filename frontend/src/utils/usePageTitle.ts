import { useEffect } from "react";
import { useLocation } from "react-router-dom";
import { Strings } from "../i18n/en";
import { useSettings } from "../i18n/settings";

const TITLES: [RegExp, (t: Strings) => string][] = [
  [/^\/$/, (t) => t.titlePlanner],
  [/^\/login$/, (t) => t.logIn],
  [/^\/register$/, (t) => t.titleRegister],
  [/^\/home$/, (t) => t.titleVacations],
  [/^\/addVacation$/, (t) => t.titleAdd],
  [/^\/editVacation\//, (t) => t.titleEdit],
  [/^\/followersChart$/, (t) => t.followers],
];

// Gives each page its own browser-tab title, e.g. "Followers – Vacations"
export const usePageTitle = () => {
  const { pathname } = useLocation();
  const { t } = useSettings();
  useEffect(() => {
    const title = TITLES.find(([pattern]) => pattern.test(pathname))?.[1](t) ?? t.titleNotFound;
    document.title = `${title} – Vacations`;
  }, [pathname, t]);
};
