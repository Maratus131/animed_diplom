import { createAsyncThunk } from '@reduxjs/toolkit'
import { AxiosInstance } from 'axios'
import { APIRoute } from '../../const'
import { AppDispatch, State } from '../../types/state'
import type { PromptContentDto, PromptFileDto, UpdatePromptRequest } from '../../types/prompts'

const fetchPromptFilesAction = createAsyncThunk<
	PromptFileDto[],
	undefined,
	{ dispatch: AppDispatch; state: State; extra: AxiosInstance; rejectValue: string }
>('adminPrompts/fetchFiles', async (_arg, { extra: api, rejectWithValue }) => {
	try {
		const { data } = await api.get<PromptFileDto[]>(APIRoute.AdminPrompts)
		return data
	} catch (error) {
		return rejectWithValue(error instanceof Error ? error.message : 'Не удалось загрузить список промптов')
	}
})

const fetchPromptContentAction = createAsyncThunk<
	PromptContentDto,
	{ name: string },
	{ dispatch: AppDispatch; state: State; extra: AxiosInstance; rejectValue: string }
>('adminPrompts/fetchContent', async ({ name }, { extra: api, rejectWithValue }) => {
	try {
		const { data } = await api.get<PromptContentDto>(`${APIRoute.AdminPrompts}/${name}`)
		return data
	} catch (error) {
		return rejectWithValue(error instanceof Error ? error.message : 'Не удалось загрузить промпт')
	}
})

const updatePromptContentAction = createAsyncThunk<
	void,
	{ name: string; payload: UpdatePromptRequest },
	{ dispatch: AppDispatch; state: State; extra: AxiosInstance; rejectValue: string }
>('adminPrompts/updateContent', async ({ name, payload }, { extra: api, rejectWithValue }) => {
	try {
		await api.put(`${APIRoute.AdminPrompts}/${name}`, payload)
	} catch (error) {
		return rejectWithValue(error instanceof Error ? error.message : 'Не удалось сохранить промпт')
	}
})

export { fetchPromptFilesAction, fetchPromptContentAction, updatePromptContentAction }

