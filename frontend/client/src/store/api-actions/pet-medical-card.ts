import { createAsyncThunk } from '@reduxjs/toolkit'
import { AxiosInstance } from 'axios'
import { APIRoute } from '../../const'
import { PetMedicalCardDto } from '../../types/pet-medical-card'
import { AppDispatch, State } from '../../types/state'

const fetchPetMedicalCardAction = createAsyncThunk<
	PetMedicalCardDto,
	{ petId: string },
	{ dispatch: AppDispatch; state: State; extra: AxiosInstance; rejectValue: string }
>('pets/fetchMedicalCard', async ({ petId }, { extra: api, rejectWithValue }) => {
	try {
		const { data } = await api.get<PetMedicalCardDto>(`${APIRoute.Pets}/${petId}/medical-card`)
		return data
	} catch (error) {
		return rejectWithValue(error instanceof Error ? error.message : 'Не удалось загрузить медицинскую карту')
	}
})

export { fetchPetMedicalCardAction }

