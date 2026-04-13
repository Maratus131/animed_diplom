import { createReducer } from "@reduxjs/toolkit";
import { AuthorizationStatusType } from "../types/authorization-status";
import { AuthorizationStatus } from "../const";
import { setAuthorizationStatus, setError, setUserData } from "./action";
import { UserData } from "../types/user-data";

export type InitialState = {
  authorizationStatus: AuthorizationStatusType;
  error: string | null;
  userData: UserData | null;

}

const initialState: InitialState = {
  authorizationStatus: AuthorizationStatus.Unknown,
  error: null,
  userData: null,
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
    });
});

export { reducer };