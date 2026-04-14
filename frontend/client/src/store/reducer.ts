import { createReducer } from "@reduxjs/toolkit";
import { AuthorizationStatusType } from "../types/authorization-status";
import { AuthorizationStatus } from "../const";
import { setAuthorizationStatus, setClientInfo, setClientInfoLoading, setError, setUserData } from "./action";
import { UserData } from "../types/user-data";
import { ClientInfo } from "../types/client-info";

export type InitialState = {
  authorizationStatus: AuthorizationStatusType;
  error: string | null;
  userData: UserData | null;
  clientInfo: ClientInfo | null;
  isClientInfoLoading: boolean;
}

const initialState: InitialState = {
  authorizationStatus: AuthorizationStatus.Unknown,
  error: null,
  userData: null,
  clientInfo: null,
  isClientInfoLoading: false,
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
});

export { reducer };