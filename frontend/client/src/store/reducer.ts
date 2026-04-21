import { createReducer } from "@reduxjs/toolkit";
import { AuthorizationStatusType } from "../types/authorization-status";
import { AuthorizationStatus } from "../const";
import { setAuthorizationStatus, setClientInfo, setClientInfoLoading, setDiaryLoading, setDiaryNotes, setError, setPetGalleryLoading, setPetsInfo, setPetsInfoLoading, setUserData, updatePetInfo } from "./action";
import { UserData } from "../types/user-data";
import { ClientInfo } from "../types/client-info";
import { DiaryNoteDto, PetDtoResponse } from "../types/pet-info";

export type InitialState = {
  authorizationStatus: AuthorizationStatusType;
  error: string | null;
  userData: UserData | null;
  clientInfo: ClientInfo | null;
  isClientInfoLoading: boolean;
  petsInfo: PetDtoResponse[];
  isPetsInfoLoading: boolean;
  isPetGalleryLoading: boolean;
  diaryNotes: DiaryNoteDto[];
  isDiaryLoading: boolean;
}

const initialState: InitialState = {
  authorizationStatus: AuthorizationStatus.Unknown,
  error: null,
  userData: null,
  clientInfo: null,
  isClientInfoLoading: false,
  petsInfo: [],
  isPetsInfoLoading: false,
  isPetGalleryLoading: false,
  diaryNotes: [],
  isDiaryLoading: false,
};

const reducer = createReducer(initialState, (builder) => {
  builder
    .addCase(setError, (state, action) => {
      state.error = action.payload;
    })
    .addCase(setAuthorizationStatus, (state, action) => {
      state.authorizationStatus = action.payload;
    })
    .addCase(setUserData, (state, action) => {
      state.userData = action.payload;
    })
    .addCase(setClientInfo, (state, action) => {
      state.clientInfo = action.payload;
    })
    .addCase(setClientInfoLoading, (state, action) => {
      state.isClientInfoLoading = action.payload;
    })
    .addCase(setPetsInfo, (state, action) => {
      state.petsInfo = action.payload;
    })
    .addCase(updatePetInfo, (state, action) => {
      const petIndex = state.petsInfo.findIndex((pet) => pet.id === action.payload.id);

      if (petIndex === -1) {
        state.petsInfo.push(action.payload);
        return;
      }

      state.petsInfo[petIndex] = action.payload;
    })
    .addCase(setPetsInfoLoading, (state, action) => {
      state.isPetsInfoLoading = action.payload;
    })
    .addCase(setPetGalleryLoading, (state, action) => {
      state.isPetGalleryLoading = action.payload;
    })
    .addCase(setDiaryNotes, (state, action) => {
      state.diaryNotes = action.payload;
    })
    .addCase(setDiaryLoading, (state, action) => {
      state.isDiaryLoading = action.payload;
    })
});

export { reducer };
