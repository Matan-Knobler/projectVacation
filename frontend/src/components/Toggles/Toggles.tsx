import { changeSettings, useSettings } from "../../i18n/settings";
import "./Toggles.css";

export const LanguageToggle = () => {
  const { t, language } = useSettings();
  const other = language === "he" ? "en" : "he";
  return (
    <button
      type="button"
      className="toggle"
      lang={other}
      aria-label={t.switchLanguage}
      onClick={() => changeSettings({ language: other })}
    >
      {t.otherLanguage}
    </button>
  );
};

export const CurrencyToggle = () => {
  const { t, currency } = useSettings();
  const other = currency === "ILS" ? "USD" : "ILS";
  const symbol = other === "ILS" ? "₪" : "$";
  return (
    <button
      type="button"
      className="toggle"
      aria-label={t.showIn(symbol)}
      onClick={() => changeSettings({ currency: other })}
    >
      {symbol}
    </button>
  );
};
