import { createAction } from "@reduxjs/toolkit";
import { AuthorizationStatusType } from "../types/authorization-status";
import { UserData } from "../types/user-data";
import { ClientInfo } from "../types/client-info";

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
    
export { setAuthorizationStatus, setError, setUserData, setClientInfo, setClientInfoLoading };