import { createAsyncThunk } from '@reduxjs/toolkit'
import { AxiosInstance } from 'axios'
import { APIRoute } from '../../const'
import { BreedOption, PetApiDtoResponse, SpeciesOption } from '../../types/pet-info'
import { DoctorSlotDto } from '../../types/appointment'
import { ServiceCatalogDto } from '../../types/service'
import { AppDispatch, State } from '../../types/state'

type ClientOption = {
	id: string
	first_name: string
	last_name: string
	phone_number: string
	login?: string | null
}

const fetchSpeciesOptionsAction = createAsyncThunk<
	SpeciesOption[],
	undefined,
	{ dispatch: AppDispatch; state: State; extra: AxiosInstance; rejectValue: string }
>('lookups/fetchSpecies', async (_arg, { extra: api, rejectWithValue }) => {
	try {
		const { data } = await api.get<SpeciesOption[]>(APIRoute.Species)
		return data
	} catch (error) {
		return rejectWithValue(error instanceof Error ? error.message : 'Не удалось загрузить виды')
	}
})

const fetchBreedOptionsAction = createAsyncThunk<
	BreedOption[],
	{ speciesId: number },
	{ dispatch: AppDispatch; state: State; extra: AxiosInstance; rejectValue: string }
>('lookups/fetchBreeds', async ({ speciesId }, { extra: api, rejectWithValue }) => {
	try {
		const { data } = await api.get<BreedOption[]>(`${APIRoute.Breeds}?speciesId=${speciesId}`)
		return data
	} catch (error) {
		return rejectWithValue(error instanceof Error ? error.message : 'Не удалось загрузить породы')
	}
})

const fetchClientsOptionsAction = createAsyncThunk<
	ClientOption[],
	undefined,
	{ dispatch: AppDispatch; state: State; extra: AxiosInstance; rejectValue: string }
>('lookups/fetchClients', async (_arg, { extra: api, rejectWithValue }) => {
	try {
		const { data } = await api.get<ClientOption[]>(APIRoute.Clients)
		return data
	} catch (error) {
		return rejectWithValue(error instanceof Error ? error.message : 'Не удалось загрузить клиентов')
	}
})

const fetchServicesListAction = createAsyncThunk<
	ServiceCatalogDto[],
	undefined,
	{ dispatch: AppDispatch; state: State; extra: AxiosInstance; rejectValue: string }
>('lookups/fetchServicesList', async (_arg, { extra: api, rejectWithValue }) => {
	try {
		const { data } = await api.get<ServiceCatalogDto[]>(APIRoute.Services)
		return data
	} catch (error) {
		return rejectWithValue(error instanceof Error ? error.message : 'Не удалось загрузить услуги')
	}
})

const fetchPetsByClientIdAction = createAsyncThunk<
	PetApiDtoResponse[],
	{ clientId: string },
	{ dispatch: AppDispatch; state: State; extra: AxiosInstance; rejectValue: string }
>('lookups/fetchPetsByClient', async ({ clientId }, { extra: api, rejectWithValue }) => {
	try {
		const { data } = await api.get<PetApiDtoResponse[]>(`${APIRoute.Pets}/client/${clientId}`)
		return data
	} catch (error) {
		return rejectWithValue(error instanceof Error ? error.message : 'Не удалось загрузить питомцев')
	}
})

const fetchDoctorSlotsListAction = createAsyncThunk<
	DoctorSlotDto[],
	{ doctorId: string; date?: string },
	{ dispatch: AppDispatch; state: State; extra: AxiosInstance; rejectValue: string }
>('lookups/fetchDoctorSlotsList', async ({ doctorId, date }, { extra: api, rejectWithValue }) => {
	try {
		const { data } = await api.get<DoctorSlotDto[]>(`${APIRoute.Slots}/doctor/${doctorId}`, {
			params: date ? { date } : undefined,
		})
		return data
	} catch (error) {
		return rejectWithValue(error instanceof Error ? error.message : 'Не удалось загрузить слоты')
	}
})

const fetchDoctorAvailableDatesAction = createAsyncThunk<
	string[],
	{ doctorId: string; date_from: string; date_to: string },
	{ dispatch: AppDispatch; state: State; extra: AxiosInstance; rejectValue: string }
>(
	'lookups/fetchDoctorAvailableDates',
	async ({ doctorId, date_from, date_to }, { extra: api, rejectWithValue }) => {
		try {
			const { data } = await api.get<string[]>(`${APIRoute.Slots}/doctor/${doctorId}/available-dates`, {
				params: {
					date_from,
					date_to,
				},
			})
			return data
		} catch (error) {
			return rejectWithValue(error instanceof Error ? error.message : 'Не удалось загрузить доступные даты')
		}
	},
)

export {
	fetchSpeciesOptionsAction,
	fetchBreedOptionsAction,
	fetchClientsOptionsAction,
	fetchServicesListAction,
	fetchPetsByClientIdAction,
	fetchDoctorSlotsListAction,
	fetchDoctorAvailableDatesAction,
}

export type { ClientOption }

