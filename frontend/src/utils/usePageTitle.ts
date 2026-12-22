import { useEffect } from "react";
import { useLocation } from "react-router-dom";

const TITLES: [RegExp, string][] = [
  [/^\/$/, "Plan your days off"],
  [/^\/login$/, "Log in"],
  [/^\/register$/, "Create an account"],
  [/^\/home$/, "Vacations to browse"],
  [/^\/addVacation$/, "Add a vacation"],
  [/^\/editVacation\//, "Edit vacation"],
  [/^\/followersChart$/, "Followers"],
];

// Gives each page its own browser-tab title, e.g. "Followers – Vacations"
export const usePageTitle = () => {
  const { pathname } = useLocation();
  useEffect(() => {
    const match = TITLES.find(([pattern]) => pattern.test(pathname));
    document.title = match ? `${match[1]} – Vacations` : "Page not found – Vacations";
  }, [pathname]);
};
