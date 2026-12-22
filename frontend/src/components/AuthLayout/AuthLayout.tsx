import { ReactNode } from "react";
import { Link } from "react-router-dom";
import loginBackground from "../../assets/login-bg.webp";
import { useSettings } from "../../i18n/settings";
import { LanguageToggle } from "../Toggles/Toggles";
import "./AuthLayout.css";

type AuthLayoutProps = {
  title: string;
  subtitle: string;
  children: ReactNode;
};

// Shared layout for the login and register pages: a photo on one side, the form on the other.
const AuthLayout = ({ title, subtitle, children }: AuthLayoutProps) => {
  const { t } = useSettings();
  return (
    <div className="auth">
      <div
        className="auth-photo"
        style={{ backgroundImage: `url(${loginBackground})` }}
        role="img"
        aria-label={t.photoOf}
      >
        <p className="auth-brand">Vacations</p>
        <p className="auth-tagline">{t.tagline}</p>
      </div>
      <div className="auth-panel">
        <div className="auth-form">
          <div className="auth-top">
            <Link className="auth-back" to="/home">
              <span aria-hidden="true">{t.backArrow}</span> {t.backToSite}
            </Link>
            <LanguageToggle />
          </div>
          <h1>{title}</h1>
          <p className="auth-subtitle">{subtitle}</p>
          {children}
        </div>
      </div>
    </div>
  );
};

export default AuthLayout;
