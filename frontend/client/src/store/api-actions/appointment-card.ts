import { createAsyncThunk } from '@reduxjs/toolkit'
import { AxiosInstance } from 'axios'
import { APIRoute } from '../../const'
import { AppDispatch, State } from '../../types/state'
import type { AppointmentCardDto, UpdateAppointmentCardPayload } from '../../types/appointment-card'

type ApiReject = {
	message: string
	status?: number
}

const fetchAppointmentCardAction = createAsyncThunk<
	AppointmentCardDto,
	{ appointmentId: string },
	{ dispatch: AppDispatch; state: State; extra: AxiosInstance; rejectValue: ApiReject }
>('appointmentCard/fetch', async ({ appointmentId }, { extra: api, rejectWithValue }) => {
	try {
		const { data } = await api.get<AppointmentCardDto>(`${APIRoute.Appointments}/${appointmentId}/card`)
		return data
	} catch (error) {
		const status = (error as { status?: number; response?: { status?: number } } | null)?.status
			?? (error as { response?: { status?: number } } | null)?.response?.status
		const message = error instanceof Error ? error.message : 'Не удалось загрузить карточку приёма'
		return rejectWithValue({ message, status })
	}
})

const createAppointmentCardAction = createAsyncThunk<
	AppointmentCardDto,
	{ appointmentId: string },
	{ dispatch: AppDispatch; state: State; extra: AxiosInstance; rejectValue: string }
>('appointmentCard/create', async ({ appointmentId }, { extra: api, rejectWithValue }) => {
	try {
		const { data } = await api.post<AppointmentCardDto>(`${APIRoute.Appointments}/${appointmentId}/card`)
		return data
	} catch (error) {
		return rejectWithValue(error instanceof Error ? error.message : 'Не удалось создать карточку приёма')
	}
})

const updateAppointmentCardAction = createAsyncThunk<
	AppointmentCardDto,
	{ appointmentId: string; payload: UpdateAppointmentCardPayload },
	{ dispatch: AppDispatch; state: State; extra: AxiosInstance; rejectValue: string }
>('appointmentCard/update', async ({ appointmentId, payload }, { extra: api, rejectWithValue }) => {
	try {
		const { data } = await api.put<AppointmentCardDto>(`${APIRoute.Appointments}/${appointmentId}/card`, payload)
		return data
	} catch (error) {
		return rejectWithValue(error instanceof Error ? error.message : 'Не удалось сохранить карточку')
	}
})

const completeAppointmentAction = createAsyncThunk<
	void,
	{ appointmentId: string },
	{ dispatch: AppDispatch; state: State; extra: AxiosInstance; rejectValue: string }
>('appointmentCard/completeAppointment', async ({ appointmentId }, { extra: api, rejectWithValue }) => {
	try {
		await api.put(`${APIRoute.Appointments}/${appointmentId}/complete`)
	} catch (error) {
		return rejectWithValue(error instanceof Error ? error.message : 'Не удалось завершить приём')
	}
})

const markNoShowAppointmentAction = createAsyncThunk<
	void,
	{ appointmentId: string },
	{ dispatch: AppDispatch; state: State; extra: AxiosInstance; rejectValue: string }
>('appointmentCard/markNoShow', async ({ appointmentId }, { extra: api, rejectWithValue }) => {
	try {
		await api.put(`${APIRoute.Appointments}/${appointmentId}/no-show`)
	} catch (error) {
		return rejectWithValue(error instanceof Error ? error.message : 'Не удалось отметить неявку')
	}
})

export {
	fetchAppointmentCardAction,
	createAppointmentCardAction,
	updateAppointmentCardAction,
	completeAppointmentAction,
	markNoShowAppointmentAction,
}
