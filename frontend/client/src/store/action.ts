import { createAction } from "@reduxjs/toolkit";
import { AuthorizationStatusType } from "../types/authorization-status";
import { UserData } from "../types/user-data";
import { ClientInfo } from "../types/client-info";
import { DiaryNoteDto, PetDtoResponse } from "../types/pet-info";

const setError = createAction('setError', (error: string | null) => ({
    payload: error
}));

const setAuthorizationStatus = createAction(
    'setAuthorizationStatus',
    (status: AuthorizationStatusType) => ({
        payload: status,
    }),
);

const setUserData = createAction<UserData | null>('user/setUserData');

const setClientInfo = createAction<ClientInfo | null>('client/setClientInfo');
const setClientInfoLoading = createAction<boolean>('client/setClientInfoLoading');
const setPetsInfo = createAction<PetDtoResponse[]>('pets/setPetsInfo');
const updatePetInfo = createAction<PetDtoResponse>('pets/updatePetInfo');
const setPetsInfoLoading = createAction<boolean>('pets/setPetsInfoLoading');
const setPetGalleryLoading = createAction<boolean>('pets/setPetGalleryLoading');
const setDiaryNotes = createAction('diary/setDiaryNotes', (notes: DiaryNoteDto[]) => ({
    payload: notes,
}));
const setDiaryLoading = createAction<boolean>('diary/setDiaryLoading');

export {
    setAuthorizationStatus,
    setError,
    setUserData,
    setClientInfo,
    setClientInfoLoading,
    setPetsInfo,
    updatePetInfo,
    setPetsInfoLoading,
    setPetGalleryLoading,
    setDiaryNotes,
    setDiaryLoading,
};
