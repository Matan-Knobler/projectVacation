import { useState } from "react";
import { useForm, SubmitHandler } from "react-hook-form";
import { NavLink, useNavigate } from "react-router-dom";
import { api, errorMessage } from "../../utils/dbURL_key";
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
      setServerError(errorMessage(error, "Registration failed"));
    }
  };

  return (
    <AuthLayout title="Create an account" subtitle="Sign up to follow vacations and find them again later.">
      <form onSubmit={handleSubmit(submit)} noValidate>
        <div className="field-row">
          <div className="field">
            <label htmlFor="reg-first">First name</label>
            <input
              id="reg-first"
              {...register("firstName", {
                required: "Enter your first name",
                minLength: { value: 2, message: "At least 2 characters" },
              })}
              type="text"
              autoComplete="given-name"
            />
            {errors.firstName && <p className="error">{errors.firstName.message}</p>}
          </div>
          <div className="field">
            <label htmlFor="reg-last">Last name</label>
            <input
              id="reg-last"
              {...register("lastName", {
                required: "Enter your last name",
                minLength: { value: 2, message: "At least 2 characters" },
              })}
              type="text"
              autoComplete="family-name"
            />
            {errors.lastName && <p className="error">{errors.lastName.message}</p>}
          </div>
        </div>
        <div className="field">
          <label htmlFor="reg-email">Email</label>
          <input
            id="reg-email"
            {...register("email", {
              required: "Enter your email",
              pattern: {
                value: /^[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}$/,
                message: "Enter a valid email, like name@example.com",
              },
            })}
            type="email"
            autoComplete="email"
          />
          {errors.email && <p className="error">{errors.email.message}</p>}
        </div>
        <div className="field">
          <label htmlFor="reg-password">Password</label>
          <input
            id="reg-password"
            {...register("password", {
              required: "Choose a password",
              minLength: { value: 8, message: "At least 8 characters" },
            })}
            type="password"
            autoComplete="new-password"
          />
          {errors.password && <p className="error">{errors.password.message}</p>}
        </div>
        {serverError && <p className="form-error">{serverError}</p>}
        <button type="submit" className="btn btn-primary" disabled={isSubmitting}>
          {isSubmitting ? "Creating account…" : "Create account"}
        </button>
      </form>
      <p className="auth-switch">
        Already have an account? <NavLink to="/login">Log in</NavLink>
      </p>
    </AuthLayout>
  );
};

export default Register;
