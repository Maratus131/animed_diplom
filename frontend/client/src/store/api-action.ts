import { createAsyncThunk } from "@reduxjs/toolkit";
import { store } from '../store';
import { setAuthorizationStatus, setClientInfo, setClientInfoLoading, setError, setUserData } from '../store/action';
import { APIRoute, TIMEOUT_SHOW_ERROR } from '../const';
import { LoginRequest, LoginResponse, RegisterClientRequest, RegisterClientResponse } from "../types/auth";
import { AxiosInstance } from "axios";
import { AppDispatch, State } from "../types/state";
import { dropAuthData, saveRefreshToken, saveToken } from "../services/token";
import { AuthorizationStatus } from "../const";
import { UserData } from "../types/user-data";
import { ClientInfo } from "../types/client-info";

const clearErrorAction = createAsyncThunk(
    'clearError',
    () => {
        setTimeout(
            () => store.dispatch(setError(null)),
            TIMEOUT_SHOW_ERROR,
        );
    },
);

const registerClientAction = createAsyncThunk<
    RegisterClientResponse,
    RegisterClientRequest,
    {
        dispatch: AppDispatch;
        state: State;
        extra: AxiosInstance;
        rejectValue: string;
    }
>(
    'user/registerClient',
    async (registerData, { dispatch, extra: api, rejectWithValue }) => {
        try {
            const { data } = await api.post<RegisterClientResponse>(
                `${APIRoute.Clients}/register`,
                {
                    login: registerData.login,
                    password: registerData.password,
                    first_name: registerData.firstName,
                    last_name: registerData.lastName,
                    phone_number: registerData.phoneNumber,
                    email: registerData.email,
                },
            );

            return data;
        } catch (error) {
            let message = "Registration failed";

            if (error instanceof Error) {
                message = error.message;
            }

            dispatch(setError(message));
            dispatch(clearErrorAction());

            return rejectWithValue(message);
        }
    },
);

const loginAction = createAsyncThunk<
    LoginResponse,
    LoginRequest,
    {
        dispatch: AppDispatch;
        state: State;
        extra: AxiosInstance;
        rejectValue: string;
    }
>('user/login', async (authData, { dispatch, extra: api, rejectWithValue }) => {
    try {
        const { data } = await api.post<LoginResponse>(APIRoute.Auth + APIRoute.Login, {
            login: authData.login,
            password: authData.password,
        });

        saveToken(data.access_token);
        saveRefreshToken(data.refresh_token);
        dispatch(setAuthorizationStatus(AuthorizationStatus.Auth));

        return data;
    } catch (error) {
        let message = "Неверный логин или пароль";

        if (error instanceof Error) {
            message = error.message;
        }

        return rejectWithValue(message);
    }
});

const logoutAction = createAsyncThunk<
    void,
    undefined,
    {
        dispatch: AppDispatch
        state: State
        extra: AxiosInstance
    }
>('user/logout', async (_arg, { dispatch, extra: api}) => {
    try {
        await api.post(APIRoute.Auth + APIRoute.Logout)
    } catch (error) {
        
    } finally {
        dropAuthData()
        dispatch(setAuthorizationStatus(AuthorizationStatus.NoAuth))
    }
})

const checkAuthAction = createAsyncThunk<
    UserData,
    undefined,
    {
        dispatch: AppDispatch;
        state: State;
        extra: AxiosInstance;
        rejectValue: string;
    }
>(
    'user/checkAuth',
    async (_arg, { dispatch, extra: api, rejectWithValue }) => {
        try {
            const { data } = await api.get(`${APIRoute.Auth}/me`);

            dispatch(setAuthorizationStatus(AuthorizationStatus.Auth));
            dispatch(setUserData(data));

            return data;
        } catch {
            dropAuthData();
            dispatch(setAuthorizationStatus(AuthorizationStatus.NoAuth));
            return rejectWithValue('Auth check failed');
        }
    },
);

const fetchClientInfoAction = createAsyncThunk<
  void,
  string,
  { dispatch: AppDispatch; state: State; extra: AxiosInstance; rejectValue: string }
>(
  'client/fetchClientInfo',
  async (clientId, { dispatch, extra: api, rejectWithValue }) => {
    dispatch(setClientInfoLoading(true));
    try {
      const { data } = await api.get<ClientInfo>(`${APIRoute.Clients}/${clientId}`);
      dispatch(setClientInfo(data));
    } catch (error) {
      dispatch(setClientInfo(null));
      return rejectWithValue(error instanceof Error ? error.message : 'Failed to fetch client info');
    } finally {
      dispatch(setClientInfoLoading(false));
    }
  }
);

export { checkAuthAction, clearErrorAction, loginAction, logoutAction, registerClientAction, fetchClientInfoAction }
