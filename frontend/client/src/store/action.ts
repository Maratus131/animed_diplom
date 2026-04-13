import { createAction } from "@reduxjs/toolkit";
import { AuthorizationStatusType } from "../types/authorization-status";
import { UserData } from "../types/user-data";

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

export { setAuthorizationStatus, setError, setUserData }