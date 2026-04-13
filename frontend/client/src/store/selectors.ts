import { State } from "../types/state.ts";
import { AuthorizationStatusType } from "../types/authorization-status";
import { UserData } from "../types/user-data";

export const getAuthorizationStatus = (state: State): AuthorizationStatusType => state.authorizationStatus;

export const getUserData = (state: State): UserData | null => state.userData;