import { Response } from "express";
import { AuthRequest } from "../middlewares/Auth";
import { addFollower, removeFollower } from "../logic/FollowLogic";
import { getFollowersCount, getVacationById } from "../logic/VacationLogic";

// The user id always comes from the verified token, never from the URL,
// so users can only follow or unfollow on their own behalf.
// Both routes answer with the vacation's new follow state, so the client
// doesn't need to reload anything.

const changeFollow = (follow: boolean) => async (req: AuthRequest, res: Response) => {
  const userId = req.user!.id;
  const vacationId = Number(req.params.vacationId);
  if (!Number.isInteger(vacationId)) {
    return res.status(400).json({ message: "Invalid vacation id" });
  }

  try {
    if (!(await getVacationById(vacationId))) {
      return res.status(404).json({ message: "Vacation not found" });
    }
    if (follow) {
      await addFollower(userId, vacationId);
    } else {
      await removeFollower(userId, vacationId);
    }
    const followersCount = await getFollowersCount(vacationId);
    res.status(200).json({ vacationId, isFollowing: follow, followersCount });
  } catch (err: any) {
    console.error(err);
    res.status(500).json({ message: "Could not update follow" });
  }
};

export const addFollowerController = changeFollow(true);
export const removeFollowerController = changeFollow(false);
