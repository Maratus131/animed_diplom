import { createAsyncThunk } from '@reduxjs/toolkit'
import { AxiosInstance } from 'axios'
import { APIRoute } from '../../const'
import { AppDispatch, State } from '../../types/state'
import { AdminDashboardStatsDto } from '../../types/admin-statistics'
import { setAdminDashboardStats, setAdminDashboardStatsLoading } from '../action'

const fetchAdminDashboardStatsAction = createAsyncThunk<
	void,
	undefined,
	{ dispatch: AppDispatch; state: State; extra: AxiosInstance; rejectValue: string }
>(
	'admin/fetchDashboardStats',
	async (_arg, { dispatch, extra: api, rejectWithValue }) => {
		dispatch(setAdminDashboardStatsLoading(true))
		try {
			const { data } = await api.get<AdminDashboardStatsDto>(`${APIRoute.Admin}/statistics`)
			dispatch(setAdminDashboardStats(data))
		} catch (error) {
			dispatch(setAdminDashboardStats(null))
			return rejectWithValue(error instanceof Error ? error.message : 'Failed to fetch admin dashboard stats')
		} finally {
			dispatch(setAdminDashboardStatsLoading(false))
		}
	},
)

export { fetchAdminDashboardStatsAction }
