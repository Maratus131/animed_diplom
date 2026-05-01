import { createAsyncThunk } from '@reduxjs/toolkit'
import { AxiosInstance } from 'axios'
import { APIRoute } from '../../const'
import { AppDispatch, State } from '../../types/state'
import { AppointmentDto, CreateAppointmentPayload, DoctorSlotDto } from '../../types/appointment'
import {
	DoctorScheduleDto,
	DoctorScheduleFormData,
	DoctorScheduleOverrideDto,
	DoctorScheduleOverrideFormData,
	PublishDoctorSlotsPayload,
} from '../../types/schedule'
import {
	setClientAppointments,
	setClientAppointmentsLoading,
	setDoctorAppointments,
	setDoctorAppointmentsLoading,
	setDoctorScheduleOverrides,
	setDoctorScheduleOverridesLoading,
	setDoctorSchedules,
	setDoctorSchedulesLoading,
	setDoctorSlots,
	setDoctorSlotsLoading,
	setError,
} from '../action'
import { clearErrorAction } from './common'

const fetchDoctorSlotsAction = createAsyncThunk<
	void,
	{ doctorId: string; date: string },
	{ dispatch: AppDispatch; state: State; extra: AxiosInstance; rejectValue: string }
>(
	'doctors/fetchDoctorSlots',
	async ({ doctorId, date }, { dispatch, extra: api, rejectWithValue }) => {
		dispatch(setDoctorSlotsLoading(true))
		try {
			const { data } = await api.get<DoctorSlotDto[]>(`${APIRoute.Slots}/doctor/${doctorId}`, {
				params: { date },
			})
			dispatch(setDoctorSlots(data))
		} catch (error) {
			dispatch(setDoctorSlots([]))
			return rejectWithValue(error instanceof Error ? error.message : 'Failed to fetch doctor slots')
		} finally {
			dispatch(setDoctorSlotsLoading(false))
		}
	},
)

const fetchDoctorAppointmentsAction = createAsyncThunk<
	void,
	string,
	{ dispatch: AppDispatch; state: State; extra: AxiosInstance; rejectValue: string }
>(
	'appointments/fetchDoctorAppointments',
	async (doctorId, { dispatch, extra: api, rejectWithValue }) => {
		dispatch(setDoctorAppointmentsLoading(true))
		try {
			const { data } = await api.get<AppointmentDto[]>(`${APIRoute.Appointments}/doctor/${doctorId}`)
			dispatch(setDoctorAppointments(data))
		} catch (error) {
			dispatch(setDoctorAppointments([]))
			return rejectWithValue(error instanceof Error ? error.message : 'Failed to fetch doctor appointments')
		} finally {
			dispatch(setDoctorAppointmentsLoading(false))
		}
	},
)

const fetchClientAppointmentsAction = createAsyncThunk<
	void,
	string,
	{ dispatch: AppDispatch; state: State; extra: AxiosInstance; rejectValue: string }
>(
	'appointments/fetchClientAppointments',
	async (clientId, { dispatch, extra: api, rejectWithValue }) => {
		dispatch(setClientAppointmentsLoading(true))
		try {
			const { data } = await api.get<AppointmentDto[]>(`${APIRoute.Appointments}/client/${clientId}`)
			dispatch(setClientAppointments(data))
		} catch (error) {
			dispatch(setClientAppointments([]))
			return rejectWithValue(error instanceof Error ? error.message : 'Failed to fetch client appointments')
		} finally {
			dispatch(setClientAppointmentsLoading(false))
		}
	},
)

const createAppointmentAction = createAsyncThunk<
	AppointmentDto,
	CreateAppointmentPayload,
	{ dispatch: AppDispatch; state: State; extra: AxiosInstance; rejectValue: string }
>(
	'appointments/createAppointment',
	async (payload, { dispatch, extra: api, rejectWithValue }) => {
		try {
			const { data } = await api.post<AppointmentDto>(APIRoute.Appointments, payload)
			return data
		} catch (error) {
			const message = error instanceof Error ? error.message : 'Failed to create appointment'
			dispatch(setError(message))
			dispatch(clearErrorAction())
			return rejectWithValue(message)
		}
	},
)

const cancelAppointmentAction = createAsyncThunk<
	AppointmentDto,
	{ appointmentId: string },
	{ dispatch: AppDispatch; state: State; extra: AxiosInstance; rejectValue: string }
>(
	'appointments/cancelAppointment',
	async ({ appointmentId }, { dispatch, extra: api, rejectWithValue }) => {
		try {
			const { data } = await api.put<AppointmentDto>(`${APIRoute.Appointments}/${appointmentId}/cancel`)
			return data
		} catch (error) {
			const message = error instanceof Error ? error.message : 'Failed to cancel appointment'
			dispatch(setError(message))
			dispatch(clearErrorAction())
			return rejectWithValue(message)
		}
	},
)

const fetchDoctorSchedulesAction = createAsyncThunk<
	void,
	string,
	{ dispatch: AppDispatch; state: State; extra: AxiosInstance; rejectValue: string }
>(
	'doctors/fetchDoctorSchedules',
	async (doctorId, { dispatch, extra: api, rejectWithValue }) => {
		dispatch(setDoctorSchedulesLoading(true))
		try {
			const { data } = await api.get<DoctorScheduleDto[]>(`${APIRoute.Doctors}/${doctorId}/schedule`)
			dispatch(setDoctorSchedules(data))
		} catch (error) {
			dispatch(setDoctorSchedules([]))
			return rejectWithValue(error instanceof Error ? error.message : 'Failed to fetch doctor schedules')
		} finally {
			dispatch(setDoctorSchedulesLoading(false))
		}
	},
)

const saveDoctorScheduleAction = createAsyncThunk<
	DoctorScheduleDto,
	{ doctorId: string; payload: DoctorScheduleFormData },
	{ dispatch: AppDispatch; state: State; extra: AxiosInstance; rejectValue: string }
>(
	'doctors/saveDoctorSchedule',
	async ({ doctorId, payload }, { dispatch, extra: api, rejectWithValue }) => {
		try {
			const { data } = await api.put<DoctorScheduleDto>(`${APIRoute.Doctors}/${doctorId}/schedule`, payload)
			dispatch(fetchDoctorSchedulesAction(doctorId))
			return data
		} catch (error) {
			const message = error instanceof Error ? error.message : 'Failed to save doctor schedule'
			dispatch(setError(message))
			dispatch(clearErrorAction())
			return rejectWithValue(message)
		}
	},
)

const fetchDoctorScheduleOverridesAction = createAsyncThunk<
	void,
	string,
	{ dispatch: AppDispatch; state: State; extra: AxiosInstance; rejectValue: string }
>(
	'doctors/fetchDoctorScheduleOverrides',
	async (doctorId, { dispatch, extra: api, rejectWithValue }) => {
		dispatch(setDoctorScheduleOverridesLoading(true))
		try {
			const { data } = await api.get<DoctorScheduleOverrideDto[]>(`${APIRoute.Doctors}/${doctorId}/schedule/overrides`)
			dispatch(setDoctorScheduleOverrides(data))
		} catch (error) {
			dispatch(setDoctorScheduleOverrides([]))
			return rejectWithValue(error instanceof Error ? error.message : 'Failed to fetch schedule overrides')
		} finally {
			dispatch(setDoctorScheduleOverridesLoading(false))
		}
	},
)

const saveDoctorScheduleOverrideAction = createAsyncThunk<
	DoctorScheduleOverrideDto,
	{ doctorId: string; payload: DoctorScheduleOverrideFormData },
	{ dispatch: AppDispatch; state: State; extra: AxiosInstance; rejectValue: string }
>(
	'doctors/saveDoctorScheduleOverride',
	async ({ doctorId, payload }, { dispatch, extra: api, rejectWithValue }) => {
		try {
			const { data } = await api.put<DoctorScheduleOverrideDto>(`${APIRoute.Doctors}/${doctorId}/schedule/overrides`, payload)
			dispatch(fetchDoctorScheduleOverridesAction(doctorId))
			return data
		} catch (error) {
			const message = error instanceof Error ? error.message : 'Failed to save schedule override'
			dispatch(setError(message))
			dispatch(clearErrorAction())
			return rejectWithValue(message)
		}
	},
)

const deleteDoctorScheduleOverrideAction = createAsyncThunk<
	void,
	{ doctorId: string; overrideId: string },
	{ dispatch: AppDispatch; state: State; extra: AxiosInstance; rejectValue: string }
>(
	'doctors/deleteDoctorScheduleOverride',
	async ({ doctorId, overrideId }, { dispatch, extra: api, rejectWithValue }) => {
		try {
			await api.delete(`${APIRoute.Doctors}/${doctorId}/schedule/overrides/${overrideId}`)
			dispatch(fetchDoctorScheduleOverridesAction(doctorId))
		} catch (error) {
			const message = error instanceof Error ? error.message : 'Failed to delete schedule override'
			dispatch(setError(message))
			dispatch(clearErrorAction())
			return rejectWithValue(message)
		}
	},
)

const publishDoctorSlotsAction = createAsyncThunk<
	DoctorSlotDto[],
	{ doctorId: string; payload: PublishDoctorSlotsPayload },
	{ dispatch: AppDispatch; state: State; extra: AxiosInstance; rejectValue: string }
>(
	'doctors/publishDoctorSlots',
	async ({ doctorId, payload }, { dispatch, extra: api, rejectWithValue }) => {
		try {
			const { data } = await api.post<DoctorSlotDto[]>(`${APIRoute.Admin}/doctors/${doctorId}/generate-slots`, payload)
			return data
		} catch (error) {
			const message = error instanceof Error ? error.message : 'Failed to publish doctor slots'
			dispatch(setError(message))
			dispatch(clearErrorAction())
			return rejectWithValue(message)
		}
	},
)

export {
	fetchDoctorSlotsAction,
	fetchDoctorAppointmentsAction,
	fetchClientAppointmentsAction,
	createAppointmentAction,
	cancelAppointmentAction,
	fetchDoctorSchedulesAction,
	saveDoctorScheduleAction,
	fetchDoctorScheduleOverridesAction,
	saveDoctorScheduleOverrideAction,
	deleteDoctorScheduleOverrideAction,
	publishDoctorSlotsAction,
}
