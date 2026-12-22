import { ReactNode } from "react";
import { Link } from "react-router-dom";
import loginBackground from "../../assets/login-bg.webp";
import "./AuthLayout.css";

type AuthLayoutProps = {
  title: string;
  subtitle: string;
  children: ReactNode;
};

// Shared layout for the login and register pages: a photo on one side, the form on the other.
const AuthLayout = ({ title, subtitle, children }: AuthLayoutProps) => (
  <div className="auth">
    <div
      className="auth-photo"
      style={{ backgroundImage: `url(${loginBackground})` }}
      role="img"
      aria-label="The Great Wall of China"
    >
      <p className="auth-brand">Vacations</p>
      <p className="auth-tagline">Turn a few days off into a long trip.</p>
    </div>
    <div className="auth-panel">
      <div className="auth-form">
        <Link className="auth-back" to="/home">
          <span aria-hidden="true">←</span> Back to the vacations
        </Link>
        <h1>{title}</h1>
        <p className="auth-subtitle">{subtitle}</p>
        {children}
      </div>
    </div>
  </div>
);

export default AuthLayout;
