import { createAsyncThunk } from '@reduxjs/toolkit'
import { AxiosInstance } from 'axios'
import { APIRoute } from '../../const'
import { setError, setPetGalleryLoading, setPetsInfo, setPetsInfoLoading, updatePetInfo } from '../action'
import { AddPetFormData, PetApiDtoResponse, PetDtoResponse } from '../../types/pet-info'
import { AppDispatch, State } from '../../types/state'
import { clearErrorAction } from './common'

function adaptPetDto(pet: PetApiDtoResponse): PetDtoResponse {
	return {
		id: pet.id,
		petName: pet.pet_name,
		birthday: pet.birthday,
		sterilized: pet.sterilized,
		weight: pet.weight,
		breedName: pet.breed_name,
		breedId: pet.breed_id,
		ownerId: pet.owner_id,
		avatarUrl: pet.avatar_url,
		photosUrl: Array.isArray(pet.photos_url) ? pet.photos_url : [],
		gender: pet.gender,
		speciesId: pet.species_id,
		chipped: pet.chipped,
	}
}

const fetchPetsInfoAction = createAsyncThunk<
	void,
	string,
	{ dispatch: AppDispatch; state: State; extra: AxiosInstance; rejectValue: string }
>(
	'pets/fetchPetsInfo',
	async (clientId, { dispatch, extra: api, rejectWithValue }) => {
		dispatch(setPetsInfoLoading(true))
		try {
			const { data } = await api.get<PetApiDtoResponse[]>(`${APIRoute.Pets}/client/${clientId}`)
			dispatch(setPetsInfo(data.map(adaptPetDto)))
		} catch (error) {
			dispatch(setPetsInfo([]))
			return rejectWithValue(error instanceof Error ? error.message : 'Failed to fetch pets info')
		} finally {
			dispatch(setPetsInfoLoading(false))
		}
	},
)

const createPetAction = createAsyncThunk<
	PetDtoResponse,
	{ clientId: string; payload: AddPetFormData },
	{ dispatch: AppDispatch; state: State; extra: AxiosInstance; rejectValue: string }
>(
	'pets/createPet',
	async ({ clientId, payload }, { dispatch, extra: api, rejectWithValue }) => {
		try {
			const formData = new FormData()
			formData.append('pet_name', payload.petName)
			formData.append('birthday', payload.birthday)
			formData.append('sterilized', String(payload.sterilized))
			formData.append('weight', String(payload.weight))
			formData.append('breed', payload.breed)
			formData.append('species', payload.species)
			formData.append('owner_id', clientId)
			formData.append('gender', payload.gender)
			formData.append('chipped', String(payload.chipped))

			if (payload.avatar) {
				formData.append('avatar', payload.avatar)
			}

			const { data } = await api.post<PetApiDtoResponse>(APIRoute.Pets, formData)
			dispatch(setPetsInfoLoading(true))
			const petsResponse = await api.get<PetApiDtoResponse[]>(`${APIRoute.Pets}/client/${clientId}`)
			dispatch(setPetsInfo(petsResponse.data.map(adaptPetDto)))
			dispatch(setPetsInfoLoading(false))
			return adaptPetDto(data)
		} catch (error) {
			dispatch(setPetsInfoLoading(false))
			const message = error instanceof Error ? error.message : 'Failed to create pet'
			dispatch(setError(message))
			dispatch(clearErrorAction())
			return rejectWithValue(message)
		}
	},
)

const updatePetAction = createAsyncThunk<
	PetDtoResponse,
	{ petId: string; payload: AddPetFormData },
	{ dispatch: AppDispatch; state: State; extra: AxiosInstance; rejectValue: string }
>(
	'pets/updatePet',
	async ({ petId, payload }, { dispatch, extra: api, rejectWithValue }) => {
		try {
			const formData = new FormData()
			formData.append('pet_name', payload.petName)
			formData.append('birthday', payload.birthday)
			formData.append('sterilized', String(payload.sterilized))
			formData.append('weight', String(payload.weight))
			formData.append('chipped', String(payload.chipped))
			formData.append('breed', payload.breed)
			formData.append('species', payload.species)
			formData.append('gender', payload.gender)

			if (payload.avatar) {
				formData.append('avatar', payload.avatar)
			}

			const { data } = await api.put<PetApiDtoResponse>(`${APIRoute.Pets}/${petId}`, formData)
			const adaptedPet = adaptPetDto(data)
			dispatch(updatePetInfo(adaptedPet))
			return adaptedPet
		} catch (error) {
			const message = error instanceof Error ? error.message : 'Failed to update pet'
			dispatch(setError(message))
			dispatch(clearErrorAction())
			return rejectWithValue(message)
		}
	},
)

const fetchPetPhotosAction = createAsyncThunk<
	PetDtoResponse,
	string,
	{ dispatch: AppDispatch; state: State; extra: AxiosInstance; rejectValue: string }
>(
	'pets/fetchPetPhotos',
	async (petId, { dispatch, extra: api, rejectWithValue }) => {
		dispatch(setPetGalleryLoading(true))
		try {
			const { data } = await api.get<PetApiDtoResponse>(`${APIRoute.Pets}/${petId}`)
			const adaptedPet = adaptPetDto(data)
			dispatch(updatePetInfo(adaptedPet))
			return adaptedPet
		} catch (error) {
			const message = error instanceof Error ? error.message : 'Failed to fetch pet photos'
			dispatch(setError(message))
			dispatch(clearErrorAction())
			return rejectWithValue(message)
		} finally {
			dispatch(setPetGalleryLoading(false))
		}
	},
)

const addPetPhotosAction = createAsyncThunk<
	PetDtoResponse,
	{ petId: string; photos: File[] },
	{ dispatch: AppDispatch; state: State; extra: AxiosInstance; rejectValue: string }
>(
	'pets/addPetPhotos',
	async ({ petId, photos }, { dispatch, extra: api, rejectWithValue }) => {
		dispatch(setPetGalleryLoading(true))
		try {
			const formData = new FormData()
			photos.forEach((photo) => {
				formData.append('photos', photo)
			})

			await api.post(`${APIRoute.Pets}/${petId}/photos`, formData)

			const { data } = await api.get<PetApiDtoResponse>(`${APIRoute.Pets}/${petId}`)
			const adaptedPet = adaptPetDto(data)
			dispatch(updatePetInfo(adaptedPet))
			return adaptedPet
		} catch (error) {
			const message = error instanceof Error ? error.message : 'Failed to add pet photos'
			dispatch(setError(message))
			dispatch(clearErrorAction())
			return rejectWithValue(message)
		} finally {
			dispatch(setPetGalleryLoading(false))
		}
	},
)

const deletePetPhotoAction = createAsyncThunk<
	PetDtoResponse,
	{ petId: string; photoUrl: string },
	{ dispatch: AppDispatch; state: State; extra: AxiosInstance; rejectValue: string }
>(
	'pets/deletePetPhoto',
	async ({ petId, photoUrl }, { dispatch, extra: api, rejectWithValue }) => {
		dispatch(setPetGalleryLoading(true))
		try {
			await api.delete(`${APIRoute.Pets}/${petId}/photos`, {
				params: { photoUrl },
			})

			const { data } = await api.get<PetApiDtoResponse>(`${APIRoute.Pets}/${petId}`)
			const adaptedPet = adaptPetDto(data)
			dispatch(updatePetInfo(adaptedPet))
			return adaptedPet
		} catch (error) {
			const message = error instanceof Error ? error.message : 'Failed to delete pet photo'
			dispatch(setError(message))
			dispatch(clearErrorAction())
			return rejectWithValue(message)
		} finally {
			dispatch(setPetGalleryLoading(false))
		}
	},
)

export {
	fetchPetsInfoAction,
	createPetAction,
	updatePetAction,
	fetchPetPhotosAction,
	addPetPhotosAction,
	deletePetPhotoAction,
}
