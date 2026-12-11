import fs from "fs";
import multer from "multer";
import path from "path";

// The server always runs from the backend folder (npm start / npm run dev)
export const ASSETS_DIR = path.resolve(process.cwd(), "public/assets");
fs.mkdirSync(ASSETS_DIR, { recursive: true });

const ALLOWED_TYPES = ["image/jpeg", "image/png", "image/webp"];

const storage = multer.diskStorage({
  destination: (req, file, cb) => cb(null, ASSETS_DIR),
  filename: (req, file, cb) =>
    cb(null, Date.now() + path.extname(file.originalname).toLowerCase()),
});

// Accepts only JPEG/PNG/WebP images up to 5MB.
export const upload = multer({
  storage,
  limits: { fileSize: 5 * 1024 * 1024 },
  fileFilter: (req, file, cb) => {
    if (ALLOWED_TYPES.includes(file.mimetype)) {
      cb(null, true);
    } else {
      cb(new Error("Only JPEG, PNG or WebP images are allowed"));
    }
  },
});
