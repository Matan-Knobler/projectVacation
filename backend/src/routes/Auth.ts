import express from "express";
import rateLimit from "express-rate-limit";
import { login, register } from "../controllers/Auth";

const router = express.Router();

// Slows down password guessing: at most 20 attempts per 15 minutes from one address.
const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 20,
  standardHeaders: "draft-7",
  legacyHeaders: false,
  message: { message: "Too many attempts. Try again in 15 minutes." },
});

router.post("/register", authLimiter, register);
router.post("/login", authLimiter, login);

export default router;
