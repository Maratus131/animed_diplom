import { createAsyncThunk } from '@reduxjs/toolkit'
import { AxiosInstance } from 'axios'
import { APIRoute } from '../../const'
import { AppDispatch, State } from '../../types/state'
import { DoctorDto, DoctorFormData } from '../../types/doctor'
import { setDoctors, setDoctorsLoading, setDoctorInfo, setDoctorInfoLoading, setError } from '../action'
import { clearErrorAction } from './common'

const fetchDoctorsAction = createAsyncThunk<
	void,
	undefined,
	{ dispatch: AppDispatch; state: State; extra: AxiosInstance; rejectValue: string }
>(
	'doctors/fetchDoctors',
	async (_arg, { dispatch, extra: api, rejectWithValue }) => {
		dispatch(setDoctorsLoading(true))
		try {
			const { data } = await api.get<DoctorDto[]>(APIRoute.Doctors)
			dispatch(setDoctors(data))
		} catch (error) {
			dispatch(setDoctors([]))
			return rejectWithValue(error instanceof Error ? error.message : 'Failed to fetch doctors')
		} finally {
			dispatch(setDoctorsLoading(false))
		}
	},
)

const fetchDoctorInfoAction = createAsyncThunk<
	void,
	string,
	{ dispatch: AppDispatch; state: State; extra: AxiosInstance; rejectValue: string }
>(
	'doctors/fetchDoctorInfo',
	async (doctorId, { dispatch, extra: api, rejectWithValue }) => {
		dispatch(setDoctorInfoLoading(true))
		try {
			const { data } = await api.get<DoctorDto>(`${APIRoute.Doctors}/${doctorId}`)
			dispatch(setDoctorInfo(data))
		} catch (error) {
			dispatch(setDoctorInfo(null))
			return rejectWithValue(error instanceof Error ? error.message : 'Failed to fetch doctor info')
		} finally {
			dispatch(setDoctorInfoLoading(false))
		}
	},
)

const createDoctorAction = createAsyncThunk<
	DoctorDto,
	DoctorFormData,
	{ dispatch: AppDispatch; state: State; extra: AxiosInstance; rejectValue: string }
>(
	'admin/createDoctor',
	async (payload, { dispatch, extra: api, rejectWithValue }) => {
		try {
			const formData = new FormData()
			formData.append('first_name', payload.first_name)
			formData.append('last_name', payload.last_name)
			formData.append('specialization_id', String(payload.specialization_id))
			if (payload.user_id) {
				formData.append('user_id', payload.user_id)
			}
			if (payload.login) {
				formData.append('login', payload.login)
			}
			if (payload.password) {
				formData.append('password', payload.password)
			}
			if (payload.avatar) {
				formData.append('avatar', payload.avatar)
			}
			const { data } = await api.post<DoctorDto>(APIRoute.Doctors, formData, {
				headers: { 'Content-Type': 'multipart/form-data' },
			})
			dispatch(fetchDoctorsAction())
			return data
		} catch (error) {
			const message = error instanceof Error ? error.message : 'Failed to create doctor'
			dispatch(setError(message))
			dispatch(clearErrorAction())
			return rejectWithValue(message)
		}
	},
)

const updateDoctorDataAction = createAsyncThunk<
	DoctorDto,
	{ doctorId: string; payload: DoctorFormData },
	{ dispatch: AppDispatch; state: State; extra: AxiosInstance; rejectValue: string }
>(
	'admin/updateDoctor',
	async ({ doctorId, payload }, { dispatch, extra: api, rejectWithValue }) => {
		try {
			const formData = new FormData()
			formData.append('first_name', payload.first_name)
			formData.append('last_name', payload.last_name)
			formData.append('specialization_id', String(payload.specialization_id))
			if (payload.user_id) {
				formData.append('user_id', payload.user_id)
			}
			if (payload.avatar) {
				formData.append('avatar', payload.avatar)
			}
			const { data } = await api.put<DoctorDto>(`${APIRoute.Doctors}/${doctorId}`, formData, {
				headers: { 'Content-Type': 'multipart/form-data' },
			})
			dispatch(fetchDoctorsAction())
			return data
		} catch (error) {
			const message = error instanceof Error ? error.message : 'Failed to update doctor'
			dispatch(setError(message))
			dispatch(clearErrorAction())
			return rejectWithValue(message)
		}
	},
)

const deleteDoctorAction = createAsyncThunk<
	void,
	{ doctorId: string },
	{ dispatch: AppDispatch; state: State; extra: AxiosInstance; rejectValue: string }
>(
	'admin/deleteDoctor',
	async ({ doctorId }, { dispatch, extra: api, rejectWithValue }) => {
		try {
			await api.delete(`${APIRoute.Doctors}/${doctorId}`)
			dispatch(fetchDoctorsAction())
		} catch (error) {
			const message = error instanceof Error ? error.message : 'Failed to delete doctor'
			dispatch(setError(message))
			dispatch(clearErrorAction())
			return rejectWithValue(message)
		}
	},
)

export { fetchDoctorsAction, fetchDoctorInfoAction, createDoctorAction, updateDoctorDataAction, deleteDoctorAction }
