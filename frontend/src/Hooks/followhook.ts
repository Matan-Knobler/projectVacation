import { setFollowAction } from "../redux/VacationReducer";
import { store } from "../redux/Store";
import { api } from "../utils/dbURL_key";

// Follow / unfollow a vacation. The server takes the user from the login token
// and answers with the new follow state, which goes straight into the store.
export const FollowVacation = () => {
  const toggleFollow = async (vacationId: number, follow: boolean) => {
    try {
      const response = follow
        ? await api.post(`/follows/${vacationId}`)
        : await api.delete(`/follows/${vacationId}`);
      const { isFollowing, followersCount } = response.data;
      store.dispatch(setFollowAction(vacationId, isFollowing, followersCount));
    } catch (err) {
      console.log(err);
    }
  };

  return { toggleFollow };
};
