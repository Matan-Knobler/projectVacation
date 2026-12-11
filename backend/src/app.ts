import express, { NextFunction, Request, Response } from "express";
import cors from "cors";
import helmet from "helmet";
import multer from "multer";
import AuthRoutes from "./routes/Auth";
import VacationRoutes from "./routes/Vacation";
import followerRoutes from "./routes/Follow";
import { ASSETS_DIR } from "./middlewares/Upload";

// Builds the Express app without starting it, so tests can use it directly.
export const createApp = () => {
  const app = express();
  app.use(helmet());
  app.use(helmet.crossOriginResourcePolicy({ policy: "cross-origin" }));
  app.use(cors({ origin: process.env.CLIENT_URL || "http://localhost:3000" }));
  app.use(express.json({ limit: "100kb" }));
  app.use(express.urlencoded({ extended: true }));
  app.use("/assets", express.static(ASSETS_DIR));

  app.use("/auth", AuthRoutes);
  app.use("/vacations", VacationRoutes);
  app.use("/follows", followerRoutes);

  app.use((req: Request, res: Response) => {
    res.status(404).json({ error: "Not found" });
  });

  // Turns upload errors (wrong file type, file too large) into a 400 response.
  app.use((err: any, req: Request, res: Response, next: NextFunction) => {
    if (err instanceof multer.MulterError || err?.message?.startsWith("Only")) {
      return res.status(400).json({ error: err.message });
    }
    console.error(err);
    res.status(500).json({ error: "Something went wrong" });
  });

  return app;
};
