import express from "express";
import {
  addFollowerController,
  removeFollowerController,
  getAllFollowersController,
} from "../controllers/Follow";
import { verifyToken } from "../middlewares/Auth";

const router = express.Router();

router.get("/", verifyToken, getAllFollowersController);
router.post("/:vacationId", verifyToken, addFollowerController);
router.delete("/:vacationId", verifyToken, removeFollowerController);

export default router;
