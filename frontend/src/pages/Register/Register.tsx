import { useState } from "react";
import { useForm, SubmitHandler } from "react-hook-form";
import { NavLink, useNavigate } from "react-router-dom";
import { api, errorMessage } from "../../utils/dbURL_key";
import { useSettings } from "../../i18n/settings";
import AuthLayout from "../../components/AuthLayout/AuthLayout";
import { store } from "../../redux/Store";
import { setLoginAction } from "../../redux/AuthReducer";

type FormData = {
  firstName: string;
  lastName: string;
  email: string;
  password: string;
};

const Register = () => {
  const { t } = useSettings();
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<FormData>();
  const navigate = useNavigate();
  const [serverError, setServerError] = useState("");

  const submit: SubmitHandler<FormData> = async (data) => {
    setServerError("");
    try {
      await api.post("/auth/register", data);
      // Log the new user straight in instead of sending them to the login page
      const response = await api.post("/auth/login", {
        email: data.email,
        password: data.password,
      });
      store.dispatch(setLoginAction(response.data.user, response.data.token));
      navigate("/home");
    } catch (error) {
      setServerError(errorMessage(error, t.registerFailed));
    }
  };

  return (
    <AuthLayout title={t.titleRegister} subtitle={t.registerSubtitle}>
      <form onSubmit={handleSubmit(submit)} noValidate>
        <div className="field-row">
          <div className="field">
            <label htmlFor="reg-first">{t.firstName}</label>
            <input
              id="reg-first"
              {...register("firstName", {
                required: t.enterFirstName,
                minLength: { value: 2, message: t.nameTooShort },
              })}
              type="text"
              autoComplete="given-name"
            />
            {errors.firstName && <p className="error">{errors.firstName.message}</p>}
          </div>
          <div className="field">
            <label htmlFor="reg-last">{t.lastName}</label>
            <input
              id="reg-last"
              {...register("lastName", {
                required: t.enterLastName,
                minLength: { value: 2, message: t.nameTooShort },
              })}
              type="text"
              autoComplete="family-name"
            />
            {errors.lastName && <p className="error">{errors.lastName.message}</p>}
          </div>
        </div>
        <div className="field">
          <label htmlFor="reg-email">{t.email}</label>
          <input
            id="reg-email"
            {...register("email", {
              required: t.enterEmail,
              pattern: {
                value: /^[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}$/,
                message: t.invalidEmail,
              },
            })}
            type="email"
            autoComplete="email"
          />
          {errors.email && <p className="error">{errors.email.message}</p>}
        </div>
        <div className="field">
          <label htmlFor="reg-password">{t.password}</label>
          <input
            id="reg-password"
            {...register("password", {
              required: t.choosePassword,
              minLength: { value: 8, message: t.passwordTooShort },
            })}
            type="password"
            autoComplete="new-password"
          />
          {errors.password && <p className="error">{errors.password.message}</p>}
        </div>
        {serverError && <p className="form-error">{serverError}</p>}
        <button type="submit" className="btn btn-primary" disabled={isSubmitting}>
          {isSubmitting ? t.creatingAccount : t.createAccountButton}
        </button>
      </form>
      <p className="auth-switch">
        {t.haveAccount} <NavLink to="/login">{t.logIn}</NavLink>
      </p>
    </AuthLayout>
  );
};

export default Register;
