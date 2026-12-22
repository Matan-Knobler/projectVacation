import { useForm, SubmitHandler } from "react-hook-form";
import { NavLink, useNavigate } from "react-router-dom";
import { store } from "../../redux/Store";
import { setLoginAction } from "../../redux/AuthReducer";
import { useState } from "react";
import { api, errorMessage } from "../../utils/dbURL_key";
import { useSettings } from "../../i18n/settings";
import AuthLayout from "../../components/AuthLayout/AuthLayout";

type FormData = {
  email: string;
  password: string;
};

// The traveler account from the sample data, also listed in the README.
// It has no admin rights.
const DEMO = { email: "demo@vacations.dev", password: "demo1234" };

const Login: React.FC = () => {
  const { t } = useSettings();
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<FormData>();

  const navigate = useNavigate();
  const [serverError, setServerError] = useState("");
  const [isDemoLoading, setIsDemoLoading] = useState(false);

  const login: SubmitHandler<FormData> = async (data) => {
    setServerError("");
    try {
      const response = await api.post("/auth/login", data);
      if (response.status === 200) {
        store.dispatch(setLoginAction(response.data.user, response.data.token));
        navigate("/home");
      }
    } catch (error) {
      setServerError(errorMessage(error, t.loginFailed));
    }
  };

  const loginAsDemo = async () => {
    setIsDemoLoading(true);
    await login(DEMO);
    setIsDemoLoading(false);
  };

  return (
    <AuthLayout title={t.logIn} subtitle={t.loginSubtitle}>
      <form onSubmit={handleSubmit(login)} noValidate>
        <div className="field">
          <label htmlFor="login-email">{t.email}</label>
          <input
            id="login-email"
            {...register("email", {
              required: t.enterEmail,
              pattern: {
                value: /^[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}$/i,
                message: t.invalidEmail,
              },
            })}
            type="email"
            autoComplete="email"
          />
          {errors.email && <p className="error">{errors.email.message}</p>}
        </div>
        <div className="field">
          <label htmlFor="login-password">{t.password}</label>
          <input
            id="login-password"
            {...register("password", {
              required: t.enterPassword,
            })}
            type="password"
            autoComplete="current-password"
          />
          {errors.password && <p className="error">{errors.password.message}</p>}
        </div>
        {serverError && <p className="form-error">{serverError}</p>}
        <button type="submit" className="btn btn-primary" disabled={isSubmitting || isDemoLoading}>
          {isSubmitting ? t.loggingIn : t.logIn}
        </button>
      </form>
      <button className="btn btn-secondary auth-demo" onClick={loginAsDemo} disabled={isSubmitting || isDemoLoading}>
        {isDemoLoading ? t.loggingIn : t.tryDemo}
      </button>
      <p className="auth-switch">
        {t.newHere} <NavLink to="/register">{t.createAccount}</NavLink>
      </p>
    </AuthLayout>
  );
};

export default Login;
