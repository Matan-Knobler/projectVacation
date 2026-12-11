import axios from "axios";
import { setLogoutAction } from "../redux/AuthReducer";
import { store } from "../redux/Store";

// Set REACT_APP_API_URL in frontend/.env to point at another server.
export const API_URL = process.env.REACT_APP_API_URL || "http://localhost:4000";

export const imageUrl = (image: string) => `${API_URL}/assets/${image}`;

export const api = axios.create({
  baseURL: API_URL,
});

// Adds the login token to every request. It is read from the Redux store,
// which is updated right away on login (localStorage is saved a bit later).
api.interceptors.request.use((config) => {
  const token = store.getState().auth.token;
  if (token) {
    config.headers["Authorization"] = `Bearer ${token}`;
  }
  return config;
});

// If the token expired or is invalid, log the user out so they can sign in again.
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401 && error.config?.url !== "/auth/login") {
      store.dispatch(setLogoutAction());
    }
    return Promise.reject(error);
  }
);

// Reads the error message the server sent, or falls back to a generic one.
export const errorMessage = (error: any, fallback = "Something went wrong") =>
  error?.response?.data?.message || error?.response?.data?.error || fallback;
