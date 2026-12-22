import { SHEKELS_PER_DOLLAR, useSettings } from "../../i18n/settings";
import "./Footer.css";

const Footer = () => {
  const { t, currency } = useSettings();
  return (
    <footer className="footer">
      <div className="footer-inner">
        <p>
          {t.footer} {currency === "ILS" && t.rateNote(SHEKELS_PER_DOLLAR)}
        </p>
        <a href="https://github.com/Matan-Knobler/projectVacation" target="_blank" rel="noreferrer">
          {t.sourceCode}
        </a>
      </div>
    </footer>
  );
};

export default Footer;
