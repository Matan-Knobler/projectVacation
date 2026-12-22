import crypto from "crypto";
import fs from "fs";
import multer from "multer";
import path from "path";

// The server always runs from the backend folder (npm start / npm run dev)
export const ASSETS_DIR = path.resolve(process.cwd(), "public/assets");
fs.mkdirSync(ASSETS_DIR, { recursive: true });

// Deletes an image from public/assets. A missing file is not an error.
export const removeImage = (image?: string) => {
  // Sample vacations link to Unsplash; there's no file of ours to delete
  if (!image || /^https?:\/\//.test(image)) return;
  const imagePath = path.join(ASSETS_DIR, path.basename(image));
  fs.unlink(imagePath, (err) => {
    if (err && err.code !== "ENOENT") console.error(err);
  });
};

// Allowed image types and the extension each one is saved with.
// The extension comes from this list, never from the uploaded file's name,
// so a file can't be saved as .html or .js and then served from /assets.
const EXTENSIONS: Record<string, string> = {
  "image/jpeg": ".jpg",
  "image/png": ".png",
  "image/webp": ".webp",
};

const storage = multer.diskStorage({
  destination: (req, file, cb) => cb(null, ASSETS_DIR),
  filename: (req, file, cb) =>
    cb(null, `${Date.now()}-${crypto.randomUUID()}${EXTENSIONS[file.mimetype]}`),
});

// Accepts only JPEG/PNG/WebP images up to 5MB.
export const upload = multer({
  storage,
  limits: { fileSize: 5 * 1024 * 1024 },
  fileFilter: (req, file, cb) => {
    if (file.mimetype in EXTENSIONS) {
      cb(null, true);
    } else {
      cb(new Error("Only JPEG, PNG or WebP images are allowed"));
    }
  },
});
