import axios from "axios";
import { getSettings, strings } from "../i18n/settings";
import { setLogoutAction } from "../redux/AuthReducer";
import { store } from "../redux/Store";

// In production the backend serves this site, so the API is on the same address ("").
// In development the API runs separately on port 4000.
// Set REACT_APP_API_URL in frontend/.env to point somewhere else.
export const API_URL =
  process.env.REACT_APP_API_URL ??
  (process.env.NODE_ENV === "production" ? "" : "http://localhost:4000");

// Sample vacations use Unsplash photo links; uploaded ones are on Cloudinary, or files
// on our server in development. Ask for an image just wide enough for where it's shown.
export const imageUrl = (image: string, width = 1200) => {
  if (image.startsWith("https://res.cloudinary.com/")) {
    return image.replace("/upload/", `/upload/c_limit,w_${width},f_auto,q_auto/`);
  }
  if (/^https?:\/\//.test(image)) {
    return image.includes("images.unsplash.com")
      ? image.replace(/([?&])w=\d+/, `$1w=${width}`)
      : image;
  }
  return `${API_URL}/assets/${image}`;
};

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

// Reads the error message the server sent, or falls back to a generic one. The server
// answers in English; in Hebrew, a message without a translation becomes the generic one.
export const errorMessage = (error: any, fallback: string): string => {
  const message = error?.response?.data?.message || error?.response?.data?.error;
  if (!message) return fallback;
  return getSettings().language === "en" ? message : strings().server[message] ?? fallback;
};
