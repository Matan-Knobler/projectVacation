import { useForm, SubmitHandler } from "react-hook-form";
import { NavLink, useNavigate } from "react-router-dom";
import { store } from "../../redux/Store";
import { setLoginAction } from "../../redux/AuthReducer";
import { useState } from "react";
import { api, errorMessage } from "../../utils/dbURL_key";
import AuthLayout from "../../components/AuthLayout/AuthLayout";

type FormData = {
  email: string;
  password: string;
};

const Login: React.FC = () => {
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<FormData>();

  const navigate = useNavigate();
  const [serverError, setServerError] = useState("");

  const login: SubmitHandler<FormData> = async (data) => {
    setServerError("");
    try {
      const response = await api.post("/auth/login", data);
      if (response.status === 200) {
        store.dispatch(setLoginAction(response.data.user, response.data.token));
        navigate("/home");
      }
    } catch (error) {
      setServerError(errorMessage(error, "Login failed"));
    }
  };

  return (
    <AuthLayout title="Log in" subtitle="Welcome back. Log in to see the vacations.">
      <form onSubmit={handleSubmit(login)} noValidate>
        <div className="field">
          <label htmlFor="login-email">Email</label>
          <input
            id="login-email"
            {...register("email", {
              required: "Enter your email",
              pattern: {
                value: /^[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}$/i,
                message: "Enter a valid email, like name@example.com",
              },
            })}
            type="email"
            autoComplete="email"
          />
          {errors.email && <p className="error">{errors.email.message}</p>}
        </div>
        <div className="field">
          <label htmlFor="login-password">Password</label>
          <input
            id="login-password"
            {...register("password", {
              required: "Enter your password",
              minLength: {
                value: 4,
                message: "Password must be at least 4 characters",
              },
            })}
            type="password"
            autoComplete="current-password"
          />
          {errors.password && <p className="error">{errors.password.message}</p>}
        </div>
        {serverError && <p className="form-error">{serverError}</p>}
        <button type="submit" className="btn btn-primary" disabled={isSubmitting}>
          {isSubmitting ? "Logging in…" : "Log in"}
        </button>
      </form>
      <p className="auth-switch">
        New here? <NavLink to="/register">Create an account</NavLink>
      </p>
    </AuthLayout>
  );
};

export default Login;
