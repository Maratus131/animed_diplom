import { createAsyncThunk } from '@reduxjs/toolkit'
import { AxiosInstance } from 'axios'
import { APIRoute } from '../../const'
import { AuthorizationStatus } from '../../const'
import { LoginRequest, RegisterClientRequest, RegisterClientResponse } from '../../types/auth'
import { UserData } from '../../types/user-data'
import { AppDispatch, State } from '../../types/state'
import { dropAuthData } from '../../services/token'
import { resetAppState, setAuthorizationStatus, setError, setUserData } from '../action'
import { setClientInfo, setDiaryNotes, setPetsInfo } from '../action'
import { clearErrorAction } from './common'

const registerClientAction = createAsyncThunk<
	RegisterClientResponse,
	RegisterClientRequest,
	{
		dispatch: AppDispatch
		state: State
		extra: AxiosInstance
		rejectValue: string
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
			)

			return data
		} catch (error) {
			const message = error instanceof Error ? error.message : 'Registration failed'
			dispatch(setError(message))
			dispatch(clearErrorAction())
			return rejectWithValue(message)
		}
	},
)

const loginAction = createAsyncThunk<
	void,
	LoginRequest,
	{
		dispatch: AppDispatch
		state: State
		extra: AxiosInstance
		rejectValue: string
	}
>('user/login', async (authData, { dispatch, extra: api, rejectWithValue }) => {
	try {
		await api.post(APIRoute.Auth + APIRoute.Login, {
			login: authData.login,
			password: authData.password,
		})

		dispatch(setAuthorizationStatus(AuthorizationStatus.Auth))
	} catch (error) {
		const message = error instanceof Error ? error.message : 'Неверный логин или пароль'
		return rejectWithValue(message)
	}
})

const logoutAction = createAsyncThunk<
	void,
	undefined,
	{
		dispatch: AppDispatch
		state: State
		extra: AxiosInstance
	}
>('user/logout', async (_arg, { dispatch, extra: api }) => {
	try {
		await api.post(APIRoute.Auth + APIRoute.Logout)
	} catch (error) {
		// ignore
	} finally {
		dropAuthData()
		dispatch(resetAppState())
		dispatch(setUserData(null))
		dispatch(setAuthorizationStatus(AuthorizationStatus.NoAuth))
	}
})

const checkAuthAction = createAsyncThunk<
	UserData,
	undefined,
	{
		dispatch: AppDispatch
		state: State
		extra: AxiosInstance
		rejectValue: string
	}
>(
	'user/checkAuth',
	async (_arg, { dispatch, extra: api, rejectWithValue }) => {
		try {
			const { data } = await api.get(`${APIRoute.Auth}/me`)

			dispatch(setAuthorizationStatus(AuthorizationStatus.Auth))
			dispatch(setUserData(data))
			dispatch(setError(null))

			if (!data.client_id) {
				dispatch(setClientInfo(null))
				dispatch(setPetsInfo([]))
				dispatch(setDiaryNotes([]))
			}

			return data
		} catch {
			dropAuthData()
			dispatch(resetAppState())
			dispatch(setAuthorizationStatus(AuthorizationStatus.NoAuth))
			return rejectWithValue('Auth check failed')
		}
	},
)

export { registerClientAction, loginAction, logoutAction, checkAuthAction }

