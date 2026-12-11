import express, { NextFunction, Request, Response } from "express";
import cors from "cors";
import dotenv from "dotenv";
import helmet from "helmet";
import multer from "multer";
import AuthRoutes from "./src/routes/Auth";
import VacationRoutes from "./src/routes/Vacation";
import followerRoutes from "./src/routes/Follow";
import tableLogic from "./src/logic/MysqlTableLogic";
import { ASSETS_DIR } from "./src/middlewares/Upload";

dotenv.config();

const REQUIRED_ENV = ["DB_HOST", "DB_PORT", "DB_DATABASE", "DB_USER", "JWT_SECRET"];
const missing = REQUIRED_ENV.filter((key) => !process.env[key]);
if (missing.length > 0) {
  console.error(`Missing environment variables: ${missing.join(", ")}`);
  process.exit(1);
}

const app = express();
app.use(helmet());
app.use(helmet.crossOriginResourcePolicy({ policy: "cross-origin" }));
app.use(cors({ origin: process.env.CLIENT_URL || "http://localhost:3000" }));
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use("/assets", express.static(ASSETS_DIR));

app.use("/auth", AuthRoutes);
app.use("/vacations", VacationRoutes);
app.use("/follows", followerRoutes);

// Turns upload errors (wrong file type, file too large) into a 400 response.
app.use((err: any, req: Request, res: Response, next: NextFunction) => {
  if (err instanceof multer.MulterError || err?.message?.startsWith("Only")) {
    return res.status(400).json({ error: err.message });
  }
  console.error(err);
  res.status(500).json({ error: "Something went wrong" });
});

const PORT = process.env.PORT || 4000;

tableLogic
  .createTables()
  .then(() => {
    console.log("Connected to database");
    app.listen(PORT, () => console.log(`Server running on port ${PORT}`));
  })
  .catch((err) => {
    console.error("Could not connect to the database", err);
    process.exit(1);
  });
