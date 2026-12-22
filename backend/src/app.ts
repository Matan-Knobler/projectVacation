import express, { NextFunction, Request, Response } from "express";
import fs from "fs";
import path from "path";
import compression from "compression";
import cors from "cors";
import helmet from "helmet";
import multer from "multer";
import AuthRoutes from "./routes/Auth";
import VacationRoutes from "./routes/Vacation";
import followerRoutes from "./routes/Follow";
import { ASSETS_DIR } from "./middlewares/Upload";

const API_PATHS = /^\/(auth|vacations|follows|assets|health)(\/|$)/;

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
          // Sample photos load from Unsplash and uploaded ones from Cloudinary; React sets inline styles
          "img-src": ["'self'", "data:", "blob:", "https://images.unsplash.com", "https://res.cloudinary.com"],
          "style-src": ["'self'", "'unsafe-inline'"],
        },
      },
    })
  );
  app.use(compression()); // the site's JavaScript goes out at about a third of its size
  app.use(helmet.crossOriginResourcePolicy({ policy: "cross-origin" }));
  // The addresses the site runs on, separated by commas. The browser remembers the
  // answer, so it doesn't ask for permission before every request.
  const sites = (process.env.CLIENT_URL || "http://localhost:3000").split(",").map((url) => url.trim());
  app.use(cors({ origin: sites, maxAge: 7200 }));
  app.use(express.json({ limit: "100kb" }));
  app.use(express.urlencoded({ extended: true }));
  // Every upload gets a new unique name, so a browser can keep it for good
  app.use("/assets", express.static(ASSETS_DIR, { maxAge: "1y", immutable: true }));

  // For the hosting service to check that the server is up. The commit shows which
  // version is really running, to compare with the latest one on GitHub.
  app.get("/health", (req: Request, res: Response) => {
    res.json({ ok: true, commit: process.env.RENDER_GIT_COMMIT?.slice(0, 7) ?? "local" });
  });

  app.use("/auth", AuthRoutes);
  app.use("/vacations", VacationRoutes);
  app.use("/follows", followerRoutes);

  // The live site has its own address (see render.yaml). This server also serves it,
  // so links to the old address keep working.
  const siteDir = path.resolve(process.cwd(), "../frontend/build");
  if (fs.existsSync(path.join(siteDir, "index.html"))) {
    // Files in /static have a hash of their content in the name (main.3172fff3.js):
    // a new version is a new file, so the browser never has to ask about them again
    app.use("/static", express.static(path.join(siteDir, "static"), { maxAge: "1y", immutable: true }));
    app.use(express.static(siteDir, { index: false, maxAge: "1h" }));
    app.get("*", (req: Request, res: Response, next: NextFunction) => {
      // Pages get the app. That includes programs that accept anything, like the ones
      // that build a preview when a link is shared. API addresses, missing files
      // (main.old.js) and calls that ask for JSON fall through to the 404 below.
      const isPage = !API_PATHS.test(req.path) && !path.extname(req.path);
      if (isPage && req.accepts(["html", "json"]) === "html") {
        return res.sendFile(path.join(siteDir, "index.html"));
      }
      next();
    });
  }

  app.use((req: Request, res: Response) => {
    res.status(404).json({ error: "Not found" });
  });

  // Turns errors that are the sender's fault into a 4xx response.
  app.use((err: any, req: Request, res: Response, next: NextFunction) => {
    if (err?.type === "entity.parse.failed") {
      return res.status(400).json({ error: "The request is not valid JSON" });
    }
    if (err?.type === "entity.too.large") {
      return res.status(413).json({ error: "The request is too large" });
    }
    // Wrong file type or file too large
    if (err instanceof multer.MulterError || err?.message?.startsWith("Only")) {
      return res.status(400).json({ error: err.message });
    }
    console.error(err);
    res.status(500).json({ error: "Something went wrong" });
  });

  return app;
};
