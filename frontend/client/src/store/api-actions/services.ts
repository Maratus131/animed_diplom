import { createAsyncThunk } from '@reduxjs/toolkit'
import { AxiosInstance } from 'axios'
import { APIRoute } from '../../const'
import { AppDispatch, State } from '../../types/state'
import { DoctorDto } from '../../types/doctor'
import { ServiceCatalogDto, ServiceCatalogFormData } from '../../types/service'
import { setError, setServices, setServicesLoading } from '../action'
import { clearErrorAction } from './common'

const fetchServicesAction = createAsyncThunk<
	void,
	undefined,
	{ dispatch: AppDispatch; state: State; extra: AxiosInstance; rejectValue: string }
>(
	'services/fetchServices',
	async (_arg, { dispatch, extra: api, rejectWithValue }) => {
		dispatch(setServicesLoading(true))
		try {
			const { data } = await api.get<ServiceCatalogDto[]>(APIRoute.Services)
			dispatch(setServices(data))
		} catch (error) {
			dispatch(setServices([]))
			return rejectWithValue(error instanceof Error ? error.message : 'Failed to fetch services')
		} finally {
			dispatch(setServicesLoading(false))
		}
	},
)

const fetchDoctorsByServiceAction = createAsyncThunk<
	DoctorDto[],
	{ serviceId: number },
	{ dispatch: AppDispatch; state: State; extra: AxiosInstance; rejectValue: string }
>(
	'services/fetchDoctorsByService',
	async ({ serviceId }, { dispatch, extra: api, rejectWithValue }) => {
		try {
			const { data } = await api.get<DoctorDto[]>(`${APIRoute.Services}/${serviceId}/doctors`)
			return data
		} catch (error) {
			const message = error instanceof Error ? error.message : 'Failed to fetch doctors by service'
			dispatch(setError(message))
			dispatch(clearErrorAction())
			return rejectWithValue(message)
		}
	},
)

const createServiceAction = createAsyncThunk<
	ServiceCatalogDto,
	ServiceCatalogFormData,
	{ dispatch: AppDispatch; state: State; extra: AxiosInstance; rejectValue: string }
>(
	'services/createService',
	async (payload, { dispatch, extra: api, rejectWithValue }) => {
		try {
			const { data } = await api.post<ServiceCatalogDto>(APIRoute.Services, payload)
			dispatch(fetchServicesAction())
			return data
		} catch (error) {
			const message = error instanceof Error ? error.message : 'Failed to create service'
			dispatch(setError(message))
			dispatch(clearErrorAction())
			return rejectWithValue(message)
		}
	},
)

const updateServiceAction = createAsyncThunk<
	ServiceCatalogDto,
	{ serviceId: number; payload: ServiceCatalogFormData },
	{ dispatch: AppDispatch; state: State; extra: AxiosInstance; rejectValue: string }
>(
	'services/updateService',
	async ({ serviceId, payload }, { dispatch, extra: api, rejectWithValue }) => {
		try {
			const { data } = await api.put<ServiceCatalogDto>(`${APIRoute.Services}/${serviceId}`, payload)
			dispatch(fetchServicesAction())
			return data
		} catch (error) {
			const message = error instanceof Error ? error.message : 'Failed to update service'
			dispatch(setError(message))
			dispatch(clearErrorAction())
			return rejectWithValue(message)
		}
	},
)

export { fetchServicesAction, fetchDoctorsByServiceAction, createServiceAction, updateServiceAction }
