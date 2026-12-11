import express from "express";
import { addFollowerController, removeFollowerController } from "../controllers/Follow";
import { validateId, verifyToken } from "../middlewares/Auth";

const router = express.Router();

router.post("/:vacationId", validateId, verifyToken, addFollowerController);
router.delete("/:vacationId", validateId, verifyToken, removeFollowerController);

export default router;
