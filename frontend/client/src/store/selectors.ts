import { State } from "../types/state.ts";
import { AuthorizationStatusType } from "../types/authorization-status";
import { UserData } from "../types/user-data";
import { PetDtoResponse } from "../types/pet-info";

export const getAuthorizationStatus = (state: State): AuthorizationStatusType => state.authorizationStatus;

export const getUserData = (state: State): UserData | null => state.userData;
export const getPetsInfo = (state: State): PetDtoResponse[] => state.petsInfo;
export const getPetsInfoLoading = (state: State): boolean => state.isPetsInfoLoading;
export const getPetGalleryLoading = (state: State): boolean => state.isPetGalleryLoading;
