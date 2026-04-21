import { createAsyncThunk } from "@reduxjs/toolkit";
import { store } from '../store';
import { setAuthorizationStatus, setClientInfo, setClientInfoLoading, setDiaryLoading, setDiaryNotes, setError, setPetGalleryLoading, setPetsInfo, setPetsInfoLoading, setUserData, updatePetInfo } from '../store/action';
import { APIRoute, TIMEOUT_SHOW_ERROR } from '../const';
import { LoginRequest, RegisterClientRequest, RegisterClientResponse } from "../types/auth";
import { AxiosInstance } from "axios";
import { AppDispatch, State } from "../types/state";
import { dropAuthData } from "../services/token";
import { AuthorizationStatus } from "../const";
import { UserData } from "../types/user-data";
import { ClientInfo } from "../types/client-info";
import { EditClientFormData } from "../types/edit-info";
import { AddDiaryNoteFormData, AddPetFormData, PetApiDtoResponse, PetDtoResponse } from "../types/pet-info";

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
    };
}

const clearErrorAction = createAsyncThunk(
    'clearError',
    () => {
        setTimeout(
            () => store.dispatch(setError(null)),
            TIMEOUT_SHOW_ERROR,
        );
    },
);

const registerClientAction = createAsyncThunk<
    RegisterClientResponse,
    RegisterClientRequest,
    {
        dispatch: AppDispatch;
        state: State;
        extra: AxiosInstance;
        rejectValue: string;
    }
>(
    'user/registerClient',
    async (registerData, { dispatch, extra: api, rejectWithValue }) => {
        try {
            const { data } = await api.post<RegisterClientResponse>(
                `${APIRoute.Clients}/register`,
                {
                    login: registerData.login,
                    password: registerData.password,
                    first_name: registerData.firstName,
                    last_name: registerData.lastName,
                    phone_number: registerData.phoneNumber,
                    email: registerData.email,
                },
            );

            return data;
        } catch (error) {
            let message = "Registration failed";

            if (error instanceof Error) {
                message = error.message;
            }

            dispatch(setError(message));
            dispatch(clearErrorAction());

            return rejectWithValue(message);
        }
    },
);

const updateClientAction = createAsyncThunk<
    ClientInfo,
    { clientId: string; payload: EditClientFormData },
    { dispatch: AppDispatch; state: State; extra: AxiosInstance; rejectValue: string }
>(
    'client/updateClient',
    async ({ clientId, payload }, { dispatch, extra: api, rejectWithValue }) => {
        try {
            const { data } = await api.put<ClientInfo>(`${APIRoute.Clients}/${clientId}`, payload);
            dispatch(setClientInfo(data));
            return data;
        } catch (error) {
            const message = error instanceof Error ? error.message : 'Failed to update client info';
            dispatch(setError(message));
            dispatch(clearErrorAction());
            return rejectWithValue(message);
        }
    }
);

const loginAction = createAsyncThunk<
    void,
    LoginRequest,
    {
        dispatch: AppDispatch;
        state: State;
        extra: AxiosInstance;
        rejectValue: string;
    }
>('user/login', async (authData, { dispatch, extra: api, rejectWithValue }) => {
    try {
        await api.post(APIRoute.Auth + APIRoute.Login, {
            login: authData.login,
            password: authData.password,
        });

        dispatch(setAuthorizationStatus(AuthorizationStatus.Auth));
    } catch (error) {
        let message = "Неверный логин или пароль";

        if (error instanceof Error) {
            message = error.message;
        }

        return rejectWithValue(message);
    }
});

const logoutAction = createAsyncThunk<
    void,
    undefined,
    {
        dispatch: AppDispatch
        state: State
        extra: AxiosInstance
    }
>('user/logout', async (_arg, { dispatch, extra: api }) => {
    try {
        await api.post(APIRoute.Auth + APIRoute.Logout)
    } catch (error) {

    } finally {
        dropAuthData()
        dispatch(setAuthorizationStatus(AuthorizationStatus.NoAuth))
    }
})

const checkAuthAction = createAsyncThunk<
    UserData,
    undefined,
    {
        dispatch: AppDispatch;
        state: State;
        extra: AxiosInstance;
        rejectValue: string;
    }
>(
    'user/checkAuth',
    async (_arg, { dispatch, extra: api, rejectWithValue }) => {
        try {
            const { data } = await api.get(`${APIRoute.Auth}/me`);

            dispatch(setAuthorizationStatus(AuthorizationStatus.Auth));
            dispatch(setUserData(data));

            return data;
        } catch {
            dropAuthData();
            dispatch(setAuthorizationStatus(AuthorizationStatus.NoAuth));
            return rejectWithValue('Auth check failed');
        }
    },
);

const fetchClientInfoAction = createAsyncThunk<
    void,
    string,
    { dispatch: AppDispatch; state: State; extra: AxiosInstance; rejectValue: string }
>(
    'client/fetchClientInfo',
    async (clientId, { dispatch, extra: api, rejectWithValue }) => {
        dispatch(setClientInfoLoading(true));
        try {
            const { data } = await api.get<ClientInfo>(`${APIRoute.Clients}/${clientId}`);
            dispatch(setClientInfo(data));
        } catch (error) {
            dispatch(setClientInfo(null));
            return rejectWithValue(error instanceof Error ? error.message : 'Failed to fetch client info');
        } finally {
            dispatch(setClientInfoLoading(false));
        }
    }
);

const fetchPetsInfoAction = createAsyncThunk<
    void,
    string,
    { dispatch: AppDispatch; state: State; extra: AxiosInstance; rejectValue: string }
>(
    'pets/fetchPetsInfo',
    async (clientId, { dispatch, extra: api, rejectWithValue }) => {
        dispatch(setPetsInfoLoading(true));
        try {
            const { data } = await api.get<PetApiDtoResponse[]>(`${APIRoute.Pets}/client/${clientId}`);
            dispatch(setPetsInfo(data.map(adaptPetDto)));
        } catch (error) {
            dispatch(setPetsInfo([]));
            return rejectWithValue(error instanceof Error ? error.message : 'Failed to fetch pets info');
        } finally {
            dispatch(setPetsInfoLoading(false));
        }
    }
);

const fetchDiaryNotesAction = createAsyncThunk<
    void,
    string,
    { dispatch: AppDispatch; state: State; extra: AxiosInstance; rejectValue: string }
>(
    'diary/fetchDiaryNotes',
    async (petId, { dispatch, extra: api, rejectWithValue }) => {
        dispatch(setDiaryLoading(true));
        try {
            const { data } = await api.get(`${APIRoute.Pets}/${petId}${APIRoute.Diary}`);
            dispatch(setDiaryNotes(data));
        } catch (error) {
            return rejectWithValue(error instanceof Error ? error.message : 'Failed to fetch diary notes');
        } finally {
            dispatch(setDiaryLoading(false));
        }
    }
);

const addDiaryNoteAction = createAsyncThunk<
    void,
    { petId: string; payload: AddDiaryNoteFormData },
    { dispatch: AppDispatch; state: State; extra: AxiosInstance; rejectValue: string }
>(
    'diary/addDiaryNote',
    async ({ petId, payload }, { dispatch, extra: api, rejectWithValue }) => {
        try {
            await api.post(
                `${APIRoute.Pets}/${petId}${APIRoute.Diary}`,
                payload,
            );

            dispatch(setDiaryLoading(true));
            const { data } = await api.get(`${APIRoute.Pets}/${petId}${APIRoute.Diary}`);
            dispatch(setDiaryNotes(data));
        } catch (error) {
            const message = error instanceof Error ? error.message : 'Failed to add diary note';
            dispatch(setError(message));
            dispatch(clearErrorAction());
            return rejectWithValue(message);
        } finally {
            dispatch(setDiaryLoading(false));
        }
    }
);

const createPetAction = createAsyncThunk<
    PetDtoResponse,
    { clientId: string; payload: AddPetFormData },
    { dispatch: AppDispatch; state: State; extra: AxiosInstance; rejectValue: string }
>(
    'pets/createPet',
    async ({ clientId, payload }, { dispatch, extra: api, rejectWithValue }) => {
        try {
            const formData = new FormData();
            formData.append('petName', payload.petName);
            formData.append('birthday', payload.birthday);
            formData.append('sterilized', String(payload.sterilized));
            formData.append('weight', String(payload.weight));
            formData.append('breed', payload.breed);
            formData.append('species', payload.species);
            formData.append('ownerId', clientId);
            formData.append('gender', payload.gender);

            if (payload.avatar) {
                formData.append('avatar', payload.avatar);
            }

            const { data } = await api.post<PetApiDtoResponse>(APIRoute.Pets, formData);
            dispatch(setPetsInfoLoading(true));
            const petsResponse = await api.get<PetApiDtoResponse[]>(`${APIRoute.Pets}/client/${clientId}`);
            dispatch(setPetsInfo(petsResponse.data.map(adaptPetDto)));
            dispatch(setPetsInfoLoading(false));
            return adaptPetDto(data);
        } catch (error) {
            dispatch(setPetsInfoLoading(false));
            const message = error instanceof Error ? error.message : 'Failed to create pet';
            dispatch(setError(message));
            dispatch(clearErrorAction());
            return rejectWithValue(message);
        }
    }
);

const updatePetAction = createAsyncThunk<
    PetDtoResponse,
    { petId: string; payload: AddPetFormData },
    { dispatch: AppDispatch; state: State; extra: AxiosInstance; rejectValue: string }
>(
    'pets/updatePet',
    async ({ petId, payload }, { dispatch, extra: api, rejectWithValue }) => {
        try {
            const formData = new FormData();
            formData.append('petName', payload.petName);
            formData.append('birthday', payload.birthday);
            formData.append('sterilized', String(payload.sterilized));
            formData.append('weight', String(payload.weight));
            formData.append('chipped', String(payload.chipped));
            formData.append('breed', payload.breed);
            formData.append('species', payload.species);
            formData.append('gender', payload.gender);

            if (payload.avatar) {
                formData.append('avatar', payload.avatar);
            }

            const { data } = await api.put<PetApiDtoResponse>(`${APIRoute.Pets}/${petId}`, formData);
            const adaptedPet = adaptPetDto(data);
            dispatch(updatePetInfo(adaptedPet));
            return adaptedPet;
        } catch (error) {
            const message = error instanceof Error ? error.message : 'Failed to update pet';
            dispatch(setError(message));
            dispatch(clearErrorAction());
            return rejectWithValue(message);
        }
    }
);

const fetchPetPhotosAction = createAsyncThunk<
    PetDtoResponse,
    string,
    { dispatch: AppDispatch; state: State; extra: AxiosInstance; rejectValue: string }
>(
    'pets/fetchPetPhotos',
    async (petId, { dispatch, extra: api, rejectWithValue }) => {
        dispatch(setPetGalleryLoading(true));
        try {
            const { data } = await api.get<PetApiDtoResponse>(`${APIRoute.Pets}/${petId}`);
            const adaptedPet = adaptPetDto(data);
            dispatch(updatePetInfo(adaptedPet));
            return adaptedPet;
        } catch (error) {
            const message = error instanceof Error ? error.message : 'Failed to fetch pet photos';
            dispatch(setError(message));
            dispatch(clearErrorAction());
            return rejectWithValue(message);
        } finally {
            dispatch(setPetGalleryLoading(false));
        }
    }
);

const addPetPhotosAction = createAsyncThunk<
    PetDtoResponse,
    { petId: string; photos: File[] },
    { dispatch: AppDispatch; state: State; extra: AxiosInstance; rejectValue: string }
>(
    'pets/addPetPhotos',
    async ({ petId, photos }, { dispatch, extra: api, rejectWithValue }) => {
        dispatch(setPetGalleryLoading(true));
        try {
            const formData = new FormData();
            photos.forEach((photo) => {
                formData.append('photos', photo);
            });

            await api.post(`${APIRoute.Pets}/${petId}/photos`, formData);

            const { data } = await api.get<PetApiDtoResponse>(`${APIRoute.Pets}/${petId}`);
            const adaptedPet = adaptPetDto(data);
            dispatch(updatePetInfo(adaptedPet));
            return adaptedPet;
        } catch (error) {
            const message = error instanceof Error ? error.message : 'Failed to add pet photos';
            dispatch(setError(message));
            dispatch(clearErrorAction());
            return rejectWithValue(message);
        } finally {
            dispatch(setPetGalleryLoading(false));
        }
    }
);

const deletePetPhotoAction = createAsyncThunk<
    PetDtoResponse,
    { petId: string; photoUrl: string },
    { dispatch: AppDispatch; state: State; extra: AxiosInstance; rejectValue: string }
>(
    'pets/deletePetPhoto',
    async ({ petId, photoUrl }, { dispatch, extra: api, rejectWithValue }) => {
        dispatch(setPetGalleryLoading(true));
        try {
            await api.delete(`${APIRoute.Pets}/${petId}/photos`, {
                params: { photoUrl },
            });

            const { data } = await api.get<PetApiDtoResponse>(`${APIRoute.Pets}/${petId}`);
            const adaptedPet = adaptPetDto(data);
            dispatch(updatePetInfo(adaptedPet));
            return adaptedPet;
        } catch (error) {
            const message = error instanceof Error ? error.message : 'Failed to delete pet photo';
            dispatch(setError(message));
            dispatch(clearErrorAction());
            return rejectWithValue(message);
        } finally {
            dispatch(setPetGalleryLoading(false));
        }
    }
);

export {
    checkAuthAction,
    clearErrorAction,
    loginAction,
    logoutAction,
    registerClientAction,
    fetchClientInfoAction,
    fetchPetsInfoAction,
    createPetAction,
    updatePetAction,
    fetchPetPhotosAction,
    addPetPhotosAction,
    deletePetPhotoAction,
    updateClientAction,
    fetchDiaryNotesAction,
    addDiaryNoteAction,
}
