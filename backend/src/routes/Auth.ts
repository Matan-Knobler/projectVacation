import express from "express";
import rateLimit from "express-rate-limit";
import { login, register } from "../controllers/Auth";
import { validate } from "../middlewares/Validate";
import { loginSchema, registerSchema } from "../validation/schemas";

const router = express.Router();

// Slows down password guessing: at most 20 attempts per 15 minutes from one address.
// Each route gets its own counter, so failed logins don't block signing up.
const limitAttempts = () =>
  rateLimit({
    windowMs: 15 * 60 * 1000,
    limit: 20,
    standardHeaders: "draft-7",
    legacyHeaders: false,
    message: { message: "Too many attempts. Try again in 15 minutes." },
  });

router.post("/register", limitAttempts(), validate(registerSchema, "message"), register);
router.post("/login", limitAttempts(), validate(loginSchema, "message"), login);

export default router;
