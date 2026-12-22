import { Request, Response } from "express";
import {
  addVacation,
  deleteVacation,
  getAllVacations,
  getVacationByTrip,
  getVacationById,
  updateVacation,
} from "../logic/VacationLogic";
import { removeImage } from "../middlewares/Upload";
import { AuthRequest } from "../middlewares/Auth";

// The fields in req.body were already checked by validate() in routes/Vacation.ts.
export const createVacation = async (req: Request, res: Response) => {
  try {
    if (!req.file) {
      return res.status(400).json({ error: "Image is required" });
    }

    // The same destination can come back on another date, but not twice on the same one
    const existing = await getVacationByTrip(req.body.destination, req.body.startDate);
    if (existing.length > 0) {
      removeImage(req.file.filename);
      return res
        .status(409)
        .json({ error: "There is already a vacation to this destination on that date" });
    }

    await addVacation({ ...req.body, image: req.file.filename });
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

    const sameTrip = await getVacationByTrip(req.body.destination, req.body.startDate);
    if (sameTrip.some((v: any) => v.id !== id)) {
      removeImage(req.file?.filename);
      return res
        .status(409)
        .json({ error: "Another vacation already goes to this destination on that date" });
    }

    // Keep the old image unless a new one was uploaded.
    const image = req.file ? req.file.filename : existing.image;
    await updateVacation(id, { ...req.body, image });
    if (req.file) removeImage(existing.image);

    const updated = await getVacationById(id);
    res.status(200).json(updated);
  } catch (err: any) {
    console.error(err);
    removeImage(req.file?.filename);
    res.status(500).json({ error: "Could not update vacation" });
  }
};
