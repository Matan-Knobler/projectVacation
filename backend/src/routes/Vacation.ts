import express from "express";
import {
  createVacation,
  deleteVacationController,
  getAllVacationsController,
  updateVacationController,
} from "../controllers/Vacation";
import { optionalToken, validateId, verifyAdmin, verifyToken } from "../middlewares/Auth";
import { upload } from "../middlewares/Upload";

const router = express.Router();

// Open to everyone; a signed-in user also sees which vacations they liked
router.get("/", optionalToken, getAllVacationsController);

// Admin only
router.post("/", verifyToken, verifyAdmin, upload.single("image"), createVacation);
router.put("/:id", validateId, verifyToken, verifyAdmin, upload.single("image"), updateVacationController);
router.delete("/:id", validateId, verifyToken, verifyAdmin, deleteVacationController);

export default router;
