import express, { NextFunction, Request, Response } from "express";
import fs from "fs";
import path from "path";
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
  // On Render the app sits behind one proxy. Trusting it lets req.ip be the
  // visitor's real address, so the login rate limit counts each visitor
  // separately instead of putting everyone in one shared bucket.
  app.set("trust proxy", 1);
  app.use(
    helmet({
      contentSecurityPolicy: {
        directives: {
          // Sample vacation photos load from Unsplash; React sets inline styles
          "img-src": ["'self'", "data:", "blob:", "https://images.unsplash.com"],
          "style-src": ["'self'", "'unsafe-inline'"],
        },
      },
    })
  );
  app.use(helmet.crossOriginResourcePolicy({ policy: "cross-origin" }));
  app.use(cors({ origin: process.env.CLIENT_URL || "http://localhost:3000" }));
  app.use(express.json({ limit: "100kb" }));
  app.use(express.urlencoded({ extended: true }));
  app.use("/assets", express.static(ASSETS_DIR));

  // For the hosting service to check that the server is up
  app.get("/health", (req: Request, res: Response) => {
    res.json({ ok: true });
  });

  app.use("/auth", AuthRoutes);
  app.use("/vacations", VacationRoutes);
  app.use("/follows", followerRoutes);

  // In production the same server also serves the built React app,
  // so the site and the API share one address.
  const siteDir = path.resolve(process.cwd(), "../frontend/build");
  if (fs.existsSync(path.join(siteDir, "index.html"))) {
    app.use(express.static(siteDir, { index: false, maxAge: "1h" }));
    app.get("*", (req: Request, res: Response, next: NextFunction) => {
      // Browser page loads get the app; API calls (Accept: json) fall through to 404
      if (req.accepts(["json", "html"]) === "html") return res.sendFile(path.join(siteDir, "index.html"));
      next();
    });
  }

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
