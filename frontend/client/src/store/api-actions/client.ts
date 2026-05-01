import { createAsyncThunk } from '@reduxjs/toolkit'
import { AxiosInstance } from 'axios'
import { APIRoute } from '../../const'
import { AppDispatch, State } from '../../types/state'
import { ClientInfo } from '../../types/client-info'
import { EditClientFormData } from '../../types/edit-info'
import { AddDiaryNoteFormData } from '../../types/pet-info'
import { setClientInfo, setClientInfoLoading, setDiaryLoading, setDiaryNotes, setError } from '../action'
import { clearErrorAction } from './common'

const updateClientAction = createAsyncThunk<
	ClientInfo,
	{ clientId: string; payload: EditClientFormData },
	{ dispatch: AppDispatch; state: State; extra: AxiosInstance; rejectValue: string }
>(
	'client/updateClient',
	async ({ clientId, payload }, { dispatch, extra: api, rejectWithValue }) => {
		try {
			const { data } = await api.put<ClientInfo>(`${APIRoute.Clients}/${clientId}`, payload)
			dispatch(setClientInfo(data))
			return data
		} catch (error) {
			const message = error instanceof Error ? error.message : 'Failed to update client info'
			dispatch(setError(message))
			dispatch(clearErrorAction())
			return rejectWithValue(message)
		}
	},
)

const fetchClientInfoAction = createAsyncThunk<
	void,
	string,
	{ dispatch: AppDispatch; state: State; extra: AxiosInstance; rejectValue: string }
>(
	'client/fetchClientInfo',
	async (clientId, { dispatch, extra: api, rejectWithValue }) => {
		dispatch(setClientInfoLoading(true))
		try {
			const { data } = await api.get<ClientInfo>(`${APIRoute.Clients}/${clientId}`)
			dispatch(setClientInfo(data))
		} catch (error) {
			dispatch(setClientInfo(null))
			return rejectWithValue(error instanceof Error ? error.message : 'Failed to fetch client info')
		} finally {
			dispatch(setClientInfoLoading(false))
		}
	},
)

const fetchDiaryNotesAction = createAsyncThunk<
	void,
	string,
	{ dispatch: AppDispatch; state: State; extra: AxiosInstance; rejectValue: string }
>(
	'diary/fetchDiaryNotes',
	async (petId, { dispatch, extra: api, rejectWithValue }) => {
		dispatch(setDiaryLoading(true))
		try {
			const { data } = await api.get(`${APIRoute.Pets}/${petId}${APIRoute.Diary}`)
			dispatch(setDiaryNotes(data))
		} catch (error) {
			return rejectWithValue(error instanceof Error ? error.message : 'Failed to fetch diary notes')
		} finally {
			dispatch(setDiaryLoading(false))
		}
	},
)

const addDiaryNoteAction = createAsyncThunk<
	void,
	{ petId: string; payload: AddDiaryNoteFormData },
	{ dispatch: AppDispatch; state: State; extra: AxiosInstance; rejectValue: string }
>(
	'diary/addDiaryNote',
	async ({ petId, payload }, { dispatch, extra: api, rejectWithValue }) => {
		try {
			await api.post(`${APIRoute.Pets}/${petId}${APIRoute.Diary}`, payload)

			dispatch(setDiaryLoading(true))
			const { data } = await api.get(`${APIRoute.Pets}/${petId}${APIRoute.Diary}`)
			dispatch(setDiaryNotes(data))
		} catch (error) {
			const message = error instanceof Error ? error.message : 'Failed to add diary note'
			dispatch(setError(message))
			dispatch(clearErrorAction())
			return rejectWithValue(message)
		} finally {
			dispatch(setDiaryLoading(false))
		}
	},
)

export { fetchClientInfoAction, updateClientAction, fetchDiaryNotesAction, addDiaryNoteAction }
