import { Response } from "express";
import { AuthRequest } from "../middlewares/Auth";
import {
  addFollower,
  removeFollower,
  getAllFollowers,
} from "../logic/FollowLogic";

// The user id always comes from the verified token, never from the URL,
// so users can only follow or unfollow on their own behalf.

export const addFollowerController = async (req: AuthRequest, res: Response) => {
  const userId = req.user!.id;
  const vacationId = Number(req.params.vacationId);
  if (!Number.isInteger(vacationId)) {
    return res.status(400).json({ message: "Invalid vacation id" });
  }

  try {
    await addFollower(userId, vacationId);
    res.status(200).json({ userId, vacationId });
  } catch (err: any) {
    console.error(err);
    res.status(500).json({ message: "Could not follow vacation" });
  }
};

export const removeFollowerController = async (
  req: AuthRequest,
  res: Response
) => {
  const userId = req.user!.id;
  const vacationId = Number(req.params.vacationId);
  if (!Number.isInteger(vacationId)) {
    return res.status(400).json({ message: "Invalid vacation id" });
  }

  try {
    await removeFollower(userId, vacationId);
    res.status(200).json({ userId, vacationId });
  } catch (err: any) {
    console.error(err);
    res.status(500).json({ message: "Could not unfollow vacation" });
  }
};

export const getAllFollowersController = async (
  req: AuthRequest,
  res: Response
) => {
  try {
    const followers = await getAllFollowers();
    res.status(200).json(followers);
  } catch (err: any) {
    console.error(err);
    res.status(500).json({ message: "Could not load followers" });
  }
};
