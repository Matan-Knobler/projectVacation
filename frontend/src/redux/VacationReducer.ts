import { Vacation } from "../models/Vacation";
import { AuthActionType } from "./AuthReducer";

export interface vacationState {
  vacations: Vacation[];
}

export enum VacationActionType {
  getVacations = "getVacations",
  deleteVacation = "deleteVacation",
  updateVacation = "updateVacation",
  setFollow = "setFollow",
}

export interface VacationAction {
  type: VacationActionType | AuthActionType;
  payload?: any;
}

export const getVacationsAction = (vacations: Vacation[]): VacationAction => ({
  type: VacationActionType.getVacations,
  payload: vacations,
});

export const deleteVacationAction = (id: number): VacationAction => ({
  type: VacationActionType.deleteVacation,
  payload: id,
});

export const updateVacationAction = (vacation: Partial<Vacation> & { id: number }): VacationAction => ({
  type: VacationActionType.updateVacation,
  payload: vacation,
});

export const setFollowAction = (
  vacationId: number,
  isFollowing: boolean,
  followersCount: number
): VacationAction => ({
  type: VacationActionType.setFollow,
  payload: { vacationId, isFollowing, followersCount },
});

export const vacationReducer = (
  currentState: vacationState = { vacations: [] },
  action: VacationAction
): vacationState => {
  switch (action.type) {
    case VacationActionType.getVacations:
      return { vacations: action.payload };

    case VacationActionType.deleteVacation:
      return {
        vacations: currentState.vacations.filter((v) => v.id !== action.payload),
      };

    case VacationActionType.updateVacation:
      // Merge, so fields the server didn't send (like followersCount) are kept
      return {
        vacations: currentState.vacations.map((v) =>
          v.id === action.payload.id ? { ...v, ...action.payload } : v
        ),
      };

    case VacationActionType.setFollow: {
      const { vacationId, isFollowing, followersCount } = action.payload;
      return {
        vacations: currentState.vacations.map((v) =>
          v.id === vacationId ? { ...v, isFollowing, followersCount } : v
        ),
      };
    }

    // Don't show the previous user's vacations after logout
    case AuthActionType.setLogout:
      return { vacations: [] };

    default:
      return currentState;
  }
};
