import { ReactNode } from "react";
import loginBackground from "../../assets/login-bg.jpg";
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
      <p className="auth-tagline">Find a trip, follow it, and see when it starts.</p>
    </div>
    <div className="auth-panel">
      <div className="auth-form">
        <h1>{title}</h1>
        <p className="auth-subtitle">{subtitle}</p>
        {children}
      </div>
    </div>
  </div>
);

export default AuthLayout;
