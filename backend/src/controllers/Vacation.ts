import { Request, Response } from "express";
import fs from "fs";
import path from "path";
import { Vacation } from "../models/Vacation";
import {
  addVacation,
  deleteVacation,
  getAllVacations,
  getVacationByDestination,
  getVacationById,
  updateVacation,
} from "../logic/VacationLogic";
import { ASSETS_DIR } from "../middlewares/Upload";
import { AuthRequest } from "../middlewares/Auth";

// Deletes an image from public/assets. A missing file is not an error.
const removeImage = (image?: string) => {
  // Sample vacations link to Unsplash; there's no file of ours to delete
  if (!image || /^https?:\/\//.test(image)) return;
  const imagePath = path.join(ASSETS_DIR, path.basename(image));
  fs.unlink(imagePath, (err) => {
    if (err && err.code !== "ENOENT") console.error(err);
  });
};

// Reads and checks the vacation fields from the request body.
// Returns an error message, or the clean values.
const parseVacation = (
  body: any
): { error: string } | Omit<Vacation, "image" | "id"> => {
  const { destination, description, startDate, endDate } = body;
  const price = Number(body.price);

  if (!destination || !description || !startDate || !endDate) {
    return { error: "All fields are required" };
  }
  const start = new Date(startDate);
  const end = new Date(endDate);
  if (isNaN(start.getTime()) || isNaN(end.getTime())) {
    return { error: "Invalid dates" };
  }
  if (end < start) {
    return { error: "End date must be after start date" };
  }
  if (!Number.isFinite(price) || price < 1 || price > 10000) {
    return { error: "Price must be between 1 and 10000" };
  }

  return {
    destination: String(destination).trim(),
    description: String(description).trim(),
    startDate,
    endDate,
    price,
  };
};

export const createVacation = async (req: Request, res: Response) => {
  try {
    const parsed = parseVacation(req.body);
    if ("error" in parsed) {
      removeImage(req.file?.filename);
      return res.status(400).json({ error: parsed.error });
    }
    if (!req.file) {
      return res.status(400).json({ error: "Image is required" });
    }

    const existing = await getVacationByDestination(parsed.destination);
    if (existing.length > 0) {
      removeImage(req.file.filename);
      return res
        .status(409)
        .json({ error: "Vacation for this destination already exists" });
    }

    await addVacation({ ...parsed, image: req.file.filename });
    res.status(201).json({ message: "Vacation created successfully" });
  } catch (err: any) {
    console.error(err);
    removeImage(req.file?.filename);
    res.status(500).json({ error: "Could not create vacation" });
  }
};

export const getAllVacationsController = async (
  req: AuthRequest,
  res: Response
) => {
  try {
    // A guest has no id; 0 matches no user, so isFollowing comes back false
    const vacations = await getAllVacations(req.user?.id ?? 0);
    res.status(200).json(vacations);
  } catch (err: any) {
    console.error(err);
    res.status(500).json({ error: "Could not load vacations" });
  }
};

export const deleteVacationController = async (req: Request, res: Response) => {
  try {
    const id = Number(req.params.id);
    const vacation = await getVacationById(id);
    if (!vacation) {
      return res.status(404).json({ message: `No vacation found with id: ${id}` });
    }

    // Follows are removed by the database (ON DELETE CASCADE).
    await deleteVacation(id);
    removeImage(vacation.image);

    res.status(200).json({ message: `Deleted vacation with id: ${id}` });
  } catch (err: any) {
    console.error(err);
    res.status(500).json({ error: "Could not delete vacation" });
  }
};

export const updateVacationController = async (req: Request, res: Response) => {
  try {
    const id = Number(req.params.id);
    const existing = await getVacationById(id);
    if (!existing) {
      removeImage(req.file?.filename);
      return res.status(404).json({ error: "No vacation found for the provided id" });
    }

    const parsed = parseVacation(req.body);
    if ("error" in parsed) {
      removeImage(req.file?.filename);
      return res.status(400).json({ error: parsed.error });
    }

    const sameName = await getVacationByDestination(parsed.destination);
    if (sameName.some((v: any) => v.id !== id)) {
      removeImage(req.file?.filename);
      return res
        .status(409)
        .json({ error: "Another vacation already has this destination" });
    }

    // Keep the old image unless a new one was uploaded.
    const image = req.file ? req.file.filename : existing.image;
    await updateVacation(id, { ...parsed, image });
    if (req.file) removeImage(existing.image);

    const updated = await getVacationById(id);
    res.status(200).json(updated);
  } catch (err: any) {
    console.error(err);
    removeImage(req.file?.filename);
    res.status(500).json({ error: "Could not update vacation" });
  }
};
