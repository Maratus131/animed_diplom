import { createAsyncThunk } from '@reduxjs/toolkit'
import { AxiosInstance } from 'axios'
import { APIRoute } from '../../const'
import { AppDispatch, State } from '../../types/state'
import { AdminUserOption, SpecializationOption } from '../../types/doctor'
import { setAdminUsers, setAdminUsersLoading, setSpecializations, setSpecializationsLoading } from '../action'

const fetchUsersAction = createAsyncThunk<
	void,
	undefined,
	{ dispatch: AppDispatch; state: State; extra: AxiosInstance; rejectValue: string }
>(
	'admin/fetchUsers',
	async (_arg, { dispatch, extra: api, rejectWithValue }) => {
		dispatch(setAdminUsersLoading(true))
		try {
			const { data } = await api.get<AdminUserOption[]>(APIRoute.Users)
			dispatch(setAdminUsers(data))
		} catch (error) {
			dispatch(setAdminUsers([]))
			return rejectWithValue(error instanceof Error ? error.message : 'Failed to fetch users')
		} finally {
			dispatch(setAdminUsersLoading(false))
		}
	},
)

const fetchSpecializationsAction = createAsyncThunk<
	void,
	undefined,
	{ dispatch: AppDispatch; state: State; extra: AxiosInstance; rejectValue: string }
>(
	'admin/fetchSpecializations',
	async (_arg, { dispatch, extra: api, rejectWithValue }) => {
		dispatch(setSpecializationsLoading(true))
		try {
			const { data } = await api.get<SpecializationOption[]>(APIRoute.Specializations)
			dispatch(setSpecializations(data))
		} catch (error) {
			dispatch(setSpecializations([]))
			return rejectWithValue(error instanceof Error ? error.message : 'Failed to fetch specializations')
		} finally {
			dispatch(setSpecializationsLoading(false))
		}
	},
)

export { fetchUsersAction, fetchSpecializationsAction }
