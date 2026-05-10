import { createAsyncThunk } from '@reduxjs/toolkit'
import { AxiosInstance } from 'axios'
import { APIRoute } from '../../const'
import { AppDispatch, State } from '../../types/state'
import { setNotice } from '../action'
import { clearNoticeAction } from './common'

const requestPasswordResetAction = createAsyncThunk<
	void,
	{ email: string },
	{ dispatch: AppDispatch; state: State; extra: AxiosInstance; rejectValue: string }
>(
	'password/requestReset',
	async ({ email }, { dispatch, extra: api, rejectWithValue }) => {
		try {
			await api.post(APIRoute.PasswordResetRequest, { email })
			dispatch(setNotice('Запрос отправлен. Проверьте почту — ссылка действует 15 минут.'))
			dispatch(clearNoticeAction())
		} catch (error) {
			const status = (error as { response?: { status?: number } } | null)?.response?.status
			if (status === 404) {
				return rejectWithValue('Email не найден')
			}
			return rejectWithValue(error instanceof Error ? error.message : 'Не удалось отправить письмо')
		}
	},
)

const confirmPasswordResetAction = createAsyncThunk<
	void,
	{ token: string; new_password: string },
	{ dispatch: AppDispatch; state: State; extra: AxiosInstance; rejectValue: string }
>(
	'password/confirmReset',
	async (payload, { dispatch, extra: api, rejectWithValue }) => {
		try {
			await api.post(APIRoute.PasswordResetConfirm, payload)
			dispatch(setNotice('Пароль обновлён. Сейчас перенаправим на вход.'))
			dispatch(clearNoticeAction())
		} catch (error) {
			return rejectWithValue(error instanceof Error ? error.message : 'Не удалось сбросить пароль')
		}
	},
)

export { requestPasswordResetAction, confirmPasswordResetAction }
