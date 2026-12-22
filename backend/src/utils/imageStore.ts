import { v2 as cloudinary } from "cloudinary";
import fs from "fs";
import path from "path";
import { ASSETS_DIR } from "../middlewares/Upload";

// Where vacation photos are kept. The disk of the free server is erased on every
// deploy and every time the server falls asleep, so when CLOUDINARY_URL is set the
// photos go to Cloudinary. Without it (local development) they stay in public/assets.

const FOLDER = "vacations";
const usesCloudinary = () => Boolean(process.env.CLOUDINARY_URL);

// The file was sent as an image but isn't one
export class BadImageError extends Error {}

const deleteFile = (filename: string) =>
  fs.unlink(path.join(ASSETS_DIR, path.basename(filename)), (err) => {
    if (err && err.code !== "ENOENT") console.error(err);
  });

// Takes the file multer saved and returns what to keep in the database:
// the full address on Cloudinary, or the file name in public/assets.
export const storeImage = async (filename: string): Promise<string> => {
  if (!usesCloudinary()) return filename;
  try {
    const result = await cloudinary.uploader.upload(path.join(ASSETS_DIR, filename), {
      folder: FOLDER,
      resource_type: "image",
      timeout: 30_000,
    });
    return result.secure_url;
  } catch (err: any) {
    // Cloudinary opens the file, so it notices when it isn't really a photo
    if (err?.http_code === 400) throw new BadImageError("This file is not a photo we can read");
    throw err;
  } finally {
    deleteFile(filename); // the copy on our disk was only for the upload
  }
};

// https://res.cloudinary.com/<account>/image/upload/v123/vacations/abc.jpg -> vacations/abc
const cloudinaryId = (image: string) =>
  image.match(new RegExp(`^https://res\\.cloudinary\\.com/.+/(${FOLDER}/[^/.]+)\\.\\w+$`))?.[1];

// Deletes a photo that is no longer used. Never fails the request: at worst an
// unused photo stays behind. Sample photos are on Unsplash and aren't ours to delete.
export const removeImage = (image?: string) => {
  if (!image) return;
  const id = cloudinaryId(image);
  if (id && usesCloudinary()) {
    cloudinary.uploader.destroy(id, { invalidate: true }).catch((err) => console.error(err));
  } else if (!/^https?:\/\//.test(image)) {
    deleteFile(image);
  }
};
