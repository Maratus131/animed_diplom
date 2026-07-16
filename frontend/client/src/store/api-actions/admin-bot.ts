import { createAsyncThunk } from '@reduxjs/toolkit'
import { AxiosInstance } from 'axios'
import { APIRoute } from '../../const'
import { AppDispatch, State } from '../../types/state'
import type { FeatureDto, FeatureUpsertPayload, ServiceFeatureWeightDto, ServiceFeatureWeightUpsertPayload } from '../../types/bot'

const fetchBotFeaturesAction = createAsyncThunk<
	FeatureDto[],
	undefined,
	{ dispatch: AppDispatch; state: State; extra: AxiosInstance; rejectValue: string }
>('adminBot/fetchFeatures', async (_arg, { extra: api, rejectWithValue }) => {
	try {
		const { data } = await api.get<FeatureDto[]>(`${APIRoute.AdminBot}/features`)
		return data
	} catch (error) {
		return rejectWithValue(error instanceof Error ? error.message : 'Не удалось загрузить признаки')
	}
})

const fetchServiceFeatureWeightsAction = createAsyncThunk<
	ServiceFeatureWeightDto[],
	{ serviceId: number },
	{ dispatch: AppDispatch; state: State; extra: AxiosInstance; rejectValue: string }
>('adminBot/fetchServiceWeights', async ({ serviceId }, { extra: api, rejectWithValue }) => {
	try {
		const { data } = await api.get<ServiceFeatureWeightDto[]>(`${APIRoute.AdminBot}/services/${serviceId}/features`)
		return data
	} catch (error) {
		return rejectWithValue(error instanceof Error ? error.message : 'Не удалось загрузить веса')
	}
})

const upsertBotFeatureAction = createAsyncThunk<
	void,
	{ featureId?: number; payload: FeatureUpsertPayload },
	{ dispatch: AppDispatch; state: State; extra: AxiosInstance; rejectValue: string }
>('adminBot/upsertFeature', async ({ featureId, payload }, { extra: api, rejectWithValue }) => {
	try {
		if (featureId) {
			await api.put(`${APIRoute.AdminBot}/features/${featureId}`, payload)
			return
		}
		await api.post(`${APIRoute.AdminBot}/features`, payload)
	} catch (error) {
		return rejectWithValue(error instanceof Error ? error.message : 'Не удалось сохранить признак')
	}
})

const deleteBotFeatureAction = createAsyncThunk<
	void,
	{ featureId: number },
	{ dispatch: AppDispatch; state: State; extra: AxiosInstance; rejectValue: string }
>('adminBot/deleteFeature', async ({ featureId }, { extra: api, rejectWithValue }) => {
	try {
		await api.delete(`${APIRoute.AdminBot}/features/${featureId}`)
	} catch (error) {
		return rejectWithValue(error instanceof Error ? error.message : 'Не удалось удалить признак')
	}
})

const saveServiceFeatureWeightsAction = createAsyncThunk<
	void,
	{ serviceId: number; payload: ServiceFeatureWeightUpsertPayload },
	{ dispatch: AppDispatch; state: State; extra: AxiosInstance; rejectValue: string }
>('adminBot/saveServiceWeights', async ({ serviceId, payload }, { extra: api, rejectWithValue }) => {
	try {
		await api.put(`${APIRoute.AdminBot}/services/${serviceId}/features`, payload)
	} catch (error) {
		return rejectWithValue(error instanceof Error ? error.message : 'Не удалось сохранить веса')
	}
})

export {
	fetchBotFeaturesAction,
	fetchServiceFeatureWeightsAction,
	upsertBotFeatureAction,
	deleteBotFeatureAction,
	saveServiceFeatureWeightsAction,
}

