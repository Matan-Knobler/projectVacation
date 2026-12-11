import {
  allFollowersAction,
  removeFollowAction,
  setFollowAction,
} from "../redux/FollowReducer";
import { store } from "../redux/Store";
import { api } from "../utils/dbURL_key";

// The server takes the user id from the login token,
// so only the vacation id is sent in the URL.
export const FollowVacation = () => {
  const addFollow = async (userId: number, vacationId: number) => {
    try {
      if (!vacationId || !userId) return;
      const response = await api.post(`/follows/${vacationId}`);
      if (response.status === 200) {
        store.dispatch(setFollowAction({ userId, vacationId }));
      }
    } catch (err) {
      console.log(err);
    }
  };

  const removeFollow = async (userId: number, vacationId: number) => {
    try {
      if (!vacationId || !userId) return;
      const response = await api.delete(`/follows/${vacationId}`);
      if (response.status === 200) {
        store.dispatch(removeFollowAction({ userId, vacationId }));
      }
    } catch (err) {
      console.log(err);
    }
  };

  const getAllFollowers = async () => {
    try {
      const res = await api.get("/follows/");
      if (res.status === 200) {
        store.dispatch(allFollowersAction(res.data));
        return res.data;
      }
    } catch (err) {
      console.log(err);
    }
  };

  return {
    addFollow,
    removeFollow,
    getAllFollowers,
  };
};
