import { createAsyncThunk } from "@reduxjs/toolkit";
import { store } from '../store';
import { resetAppState, setAdminUsers, setAdminUsersLoading, setAuthorizationStatus, setClientAppointments, setClientAppointmentsLoading, setClientInfo, setClientInfoLoading, setDiaryLoading, setDiaryNotes, setDoctorAppointments, setDoctorAppointmentsLoading, setDoctorScheduleOverrides, setDoctorScheduleOverridesLoading, setDoctorSchedules, setDoctorSchedulesLoading, setDoctorSlots, setDoctorSlotsLoading, setDoctors, setDoctorsLoading, setError, setPetGalleryLoading, setPetsInfo, setPetsInfoLoading, setServices, setServicesLoading, setSpecializations, setSpecializationsLoading, setUserData, updatePetInfo } from '../store/action';
import { APIRoute, TIMEOUT_SHOW_ERROR } from '../const';
import { AppointmentDto, CreateAppointmentPayload, DoctorSlotDto } from "../types/appointment";
import { LoginRequest, RegisterClientRequest, RegisterClientResponse } from "../types/auth";
import { AdminUserOption, DoctorDto, DoctorFormData, SpecializationOption } from "../types/doctor";
import { AxiosInstance } from "axios";
import { AppDispatch, State } from "../types/state";
import { dropAuthData } from "../services/token";
import { AuthorizationStatus } from "../const";
import { UserData } from "../types/user-data";
import { ClientInfo } from "../types/client-info";
import { EditClientFormData } from "../types/edit-info";
import { AddDiaryNoteFormData, AddPetFormData, PetApiDtoResponse, PetDtoResponse } from "../types/pet-info";
import { DoctorScheduleDto, DoctorScheduleFormData, DoctorScheduleOverrideDto, DoctorScheduleOverrideFormData, PublishDoctorSlotsPayload } from "../types/schedule";
import { ServiceCatalogDto, ServiceCatalogFormData } from "../types/service";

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
        dispatch(resetAppState())
        dispatch(setUserData(null))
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
            dispatch(setError(null));

            if (!data.client_id) {
                dispatch(setClientInfo(null));
                dispatch(setPetsInfo([]));
                dispatch(setDiaryNotes([]));
            }

            return data;
        } catch {
            dropAuthData();
            dispatch(resetAppState());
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
            formData.append('pet_name', payload.petName);
            formData.append('birthday', payload.birthday);
            formData.append('sterilized', String(payload.sterilized));
            formData.append('weight', String(payload.weight));
            formData.append('breed', payload.breed);
            formData.append('species', payload.species);
            formData.append('owner_id', clientId);
            formData.append('gender', payload.gender);
            formData.append('chipped', String(payload.chipped));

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
            formData.append('pet_name', payload.petName);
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

const fetchDoctorsAction = createAsyncThunk<
    void,
    undefined,
    { dispatch: AppDispatch; state: State; extra: AxiosInstance; rejectValue: string }
>(
    'doctors/fetchDoctors',
    async (_arg, { dispatch, extra: api, rejectWithValue }) => {
        dispatch(setDoctorsLoading(true));
        try {
            const { data } = await api.get<DoctorDto[]>(APIRoute.Doctors);
            dispatch(setDoctors(data));
        } catch (error) {
            dispatch(setDoctors([]));
            return rejectWithValue(error instanceof Error ? error.message : 'Failed to fetch doctors');
        } finally {
            dispatch(setDoctorsLoading(false));
        }
    }
);

const fetchDoctorSlotsAction = createAsyncThunk<
    void,
    { doctorId: string; date: string },
    { dispatch: AppDispatch; state: State; extra: AxiosInstance; rejectValue: string }
>(
    'doctors/fetchDoctorSlots',
    async ({ doctorId, date }, { dispatch, extra: api, rejectWithValue }) => {
        dispatch(setDoctorSlotsLoading(true));
        try {
            const { data } = await api.get<DoctorSlotDto[]>(`${APIRoute.Slots}/doctor/${doctorId}`, {
                params: { date },
            });
            dispatch(setDoctorSlots(data));
        } catch (error) {
            dispatch(setDoctorSlots([]));
            return rejectWithValue(error instanceof Error ? error.message : 'Failed to fetch doctor slots');
        } finally {
            dispatch(setDoctorSlotsLoading(false));
        }
    }
);

const fetchDoctorAppointmentsAction = createAsyncThunk<
    void,
    string,
    { dispatch: AppDispatch; state: State; extra: AxiosInstance; rejectValue: string }
>(
    'appointments/fetchDoctorAppointments',
    async (doctorId, { dispatch, extra: api, rejectWithValue }) => {
        dispatch(setDoctorAppointmentsLoading(true));
        try {
            const { data } = await api.get<AppointmentDto[]>(`${APIRoute.Appointments}/doctor/${doctorId}`);
            dispatch(setDoctorAppointments(data));
        } catch (error) {
            dispatch(setDoctorAppointments([]));
            return rejectWithValue(error instanceof Error ? error.message : 'Failed to fetch doctor appointments');
        } finally {
            dispatch(setDoctorAppointmentsLoading(false));
        }
    }
);

const fetchClientAppointmentsAction = createAsyncThunk<
    void,
    string,
    { dispatch: AppDispatch; state: State; extra: AxiosInstance; rejectValue: string }
>(
    'appointments/fetchClientAppointments',
    async (clientId, { dispatch, extra: api, rejectWithValue }) => {
        dispatch(setClientAppointmentsLoading(true));
        try {
            const { data } = await api.get<AppointmentDto[]>(`${APIRoute.Appointments}/client/${clientId}`);
            dispatch(setClientAppointments(data));
        } catch (error) {
            dispatch(setClientAppointments([]));
            return rejectWithValue(error instanceof Error ? error.message : 'Failed to fetch client appointments');
        } finally {
            dispatch(setClientAppointmentsLoading(false));
        }
    }
);

const createAppointmentAction = createAsyncThunk<
    AppointmentDto,
    CreateAppointmentPayload,
    { dispatch: AppDispatch; state: State; extra: AxiosInstance; rejectValue: string }
>(
    'appointments/createAppointment',
    async (payload, { dispatch, extra: api, rejectWithValue }) => {
        try {
            const { data } = await api.post<AppointmentDto>(APIRoute.Appointments, payload);
            return data;
        } catch (error) {
            const message = error instanceof Error ? error.message : 'Failed to create appointment';
            dispatch(setError(message));
            dispatch(clearErrorAction());
            return rejectWithValue(message);
        }
    }
);

const cancelAppointmentAction = createAsyncThunk<
    AppointmentDto,
    { appointmentId: string },
    { dispatch: AppDispatch; state: State; extra: AxiosInstance; rejectValue: string }
>(
    'appointments/cancelAppointment',
    async ({ appointmentId }, { dispatch, extra: api, rejectWithValue }) => {
        try {
            const { data } = await api.put<AppointmentDto>(`${APIRoute.Appointments}/${appointmentId}/cancel`);
            return data;
        } catch (error) {
            const message = error instanceof Error ? error.message : 'Failed to cancel appointment';
            dispatch(setError(message));
            dispatch(clearErrorAction());
            return rejectWithValue(message);
        }
    }
);

const fetchDoctorSchedulesAction = createAsyncThunk<
    void,
    string,
    { dispatch: AppDispatch; state: State; extra: AxiosInstance; rejectValue: string }
>(
    'doctors/fetchDoctorSchedules',
    async (doctorId, { dispatch, extra: api, rejectWithValue }) => {
        dispatch(setDoctorSchedulesLoading(true));
        try {
            const { data } = await api.get<DoctorScheduleDto[]>(`${APIRoute.Doctors}/${doctorId}/schedule`);
            dispatch(setDoctorSchedules(data));
        } catch (error) {
            dispatch(setDoctorSchedules([]));
            return rejectWithValue(error instanceof Error ? error.message : 'Failed to fetch doctor schedules');
        } finally {
            dispatch(setDoctorSchedulesLoading(false));
        }
    }
);

const saveDoctorScheduleAction = createAsyncThunk<
    DoctorScheduleDto,
    { doctorId: string; payload: DoctorScheduleFormData },
    { dispatch: AppDispatch; state: State; extra: AxiosInstance; rejectValue: string }
>(
    'doctors/saveDoctorSchedule',
    async ({ doctorId, payload }, { dispatch, extra: api, rejectWithValue }) => {
        try {
            const { data } = await api.put<DoctorScheduleDto>(`${APIRoute.Doctors}/${doctorId}/schedule`, payload);
            dispatch(fetchDoctorSchedulesAction(doctorId));
            return data;
        } catch (error) {
            const message = error instanceof Error ? error.message : 'Failed to save doctor schedule';
            dispatch(setError(message));
            dispatch(clearErrorAction());
            return rejectWithValue(message);
        }
    }
);

const fetchDoctorScheduleOverridesAction = createAsyncThunk<
    void,
    string,
    { dispatch: AppDispatch; state: State; extra: AxiosInstance; rejectValue: string }
>(
    'doctors/fetchDoctorScheduleOverrides',
    async (doctorId, { dispatch, extra: api, rejectWithValue }) => {
        dispatch(setDoctorScheduleOverridesLoading(true));
        try {
            const { data } = await api.get<DoctorScheduleOverrideDto[]>(`${APIRoute.Doctors}/${doctorId}/schedule/overrides`);
            dispatch(setDoctorScheduleOverrides(data));
        } catch (error) {
            dispatch(setDoctorScheduleOverrides([]));
            return rejectWithValue(error instanceof Error ? error.message : 'Failed to fetch schedule overrides');
        } finally {
            dispatch(setDoctorScheduleOverridesLoading(false));
        }
    }
);

const saveDoctorScheduleOverrideAction = createAsyncThunk<
    DoctorScheduleOverrideDto,
    { doctorId: string; payload: DoctorScheduleOverrideFormData },
    { dispatch: AppDispatch; state: State; extra: AxiosInstance; rejectValue: string }
>(
    'doctors/saveDoctorScheduleOverride',
    async ({ doctorId, payload }, { dispatch, extra: api, rejectWithValue }) => {
        try {
            const { data } = await api.put<DoctorScheduleOverrideDto>(`${APIRoute.Doctors}/${doctorId}/schedule/overrides`, payload);
            dispatch(fetchDoctorScheduleOverridesAction(doctorId));
            return data;
        } catch (error) {
            const message = error instanceof Error ? error.message : 'Failed to save schedule override';
            dispatch(setError(message));
            dispatch(clearErrorAction());
            return rejectWithValue(message);
        }
    }
);

const deleteDoctorScheduleOverrideAction = createAsyncThunk<
    void,
    { doctorId: string; overrideId: string },
    { dispatch: AppDispatch; state: State; extra: AxiosInstance; rejectValue: string }
>(
    'doctors/deleteDoctorScheduleOverride',
    async ({ doctorId, overrideId }, { dispatch, extra: api, rejectWithValue }) => {
        try {
            await api.delete(`${APIRoute.Doctors}/${doctorId}/schedule/overrides/${overrideId}`);
            dispatch(fetchDoctorScheduleOverridesAction(doctorId));
        } catch (error) {
            const message = error instanceof Error ? error.message : 'Failed to delete schedule override';
            dispatch(setError(message));
            dispatch(clearErrorAction());
            return rejectWithValue(message);
        }
    }
);

const publishDoctorSlotsAction = createAsyncThunk<
    DoctorSlotDto[],
    { doctorId: string; payload: PublishDoctorSlotsPayload },
    { dispatch: AppDispatch; state: State; extra: AxiosInstance; rejectValue: string }
>(
    'doctors/publishDoctorSlots',
    async ({ doctorId, payload }, { dispatch, extra: api, rejectWithValue }) => {
        try {
            const { data } = await api.post<DoctorSlotDto[]>(`${APIRoute.Admin}/doctors/${doctorId}/generate-slots`, payload);
            return data;
        } catch (error) {
            const message = error instanceof Error ? error.message : 'Failed to publish doctor slots';
            dispatch(setError(message));
            dispatch(clearErrorAction());
            return rejectWithValue(message);
        }
    }
);

const fetchUsersAction = createAsyncThunk<
    void,
    undefined,
    { dispatch: AppDispatch; state: State; extra: AxiosInstance; rejectValue: string }
>(
    'admin/fetchUsers',
    async (_arg, { dispatch, extra: api, rejectWithValue }) => {
        dispatch(setAdminUsersLoading(true));
        try {
            const { data } = await api.get<AdminUserOption[]>(APIRoute.Users);
            dispatch(setAdminUsers(data));
        } catch (error) {
            dispatch(setAdminUsers([]));
            return rejectWithValue(error instanceof Error ? error.message : 'Failed to fetch users');
        } finally {
            dispatch(setAdminUsersLoading(false));
        }
    }
);

const fetchSpecializationsAction = createAsyncThunk<
    void,
    undefined,
    { dispatch: AppDispatch; state: State; extra: AxiosInstance; rejectValue: string }
>(
    'admin/fetchSpecializations',
    async (_arg, { dispatch, extra: api, rejectWithValue }) => {
        dispatch(setSpecializationsLoading(true));
        try {
            const { data } = await api.get<SpecializationOption[]>(APIRoute.Specializations);
            dispatch(setSpecializations(data));
        } catch (error) {
            dispatch(setSpecializations([]));
            return rejectWithValue(error instanceof Error ? error.message : 'Failed to fetch specializations');
        } finally {
            dispatch(setSpecializationsLoading(false));
        }
    }
);

const fetchServicesAction = createAsyncThunk<
    void,
    undefined,
    { dispatch: AppDispatch; state: State; extra: AxiosInstance; rejectValue: string }
>(
    'services/fetchServices',
    async (_arg, { dispatch, extra: api, rejectWithValue }) => {
        dispatch(setServicesLoading(true));
        try {
            const { data } = await api.get<ServiceCatalogDto[]>(APIRoute.Services);
            dispatch(setServices(data));
        } catch (error) {
            dispatch(setServices([]));
            return rejectWithValue(error instanceof Error ? error.message : 'Failed to fetch services');
        } finally {
            dispatch(setServicesLoading(false));
        }
    }
);

const fetchDoctorsByServiceAction = createAsyncThunk<
    DoctorDto[],
    { serviceId: number },
    { dispatch: AppDispatch; state: State; extra: AxiosInstance; rejectValue: string }
>(
    'services/fetchDoctorsByService',
    async ({ serviceId }, { dispatch, extra: api, rejectWithValue }) => {
        try {
            const { data } = await api.get<DoctorDto[]>(`${APIRoute.Services}/${serviceId}/doctors`);
            return data;
        } catch (error) {
            const message = error instanceof Error ? error.message : 'Failed to fetch doctors by service';
            dispatch(setError(message));
            dispatch(clearErrorAction());
            return rejectWithValue(message);
        }
    }
);

const createServiceAction = createAsyncThunk<
    ServiceCatalogDto,
    ServiceCatalogFormData,
    { dispatch: AppDispatch; state: State; extra: AxiosInstance; rejectValue: string }
>(
    'services/createService',
    async (payload, { dispatch, extra: api, rejectWithValue }) => {
        try {
            const { data } = await api.post<ServiceCatalogDto>(APIRoute.Services, payload);
            dispatch(fetchServicesAction());
            return data;
        } catch (error) {
            const message = error instanceof Error ? error.message : 'Failed to create service';
            dispatch(setError(message));
            dispatch(clearErrorAction());
            return rejectWithValue(message);
        }
    }
);

const updateServiceAction = createAsyncThunk<
    ServiceCatalogDto,
    { serviceId: number; payload: ServiceCatalogFormData },
    { dispatch: AppDispatch; state: State; extra: AxiosInstance; rejectValue: string }
>(
    'services/updateService',
    async ({ serviceId, payload }, { dispatch, extra: api, rejectWithValue }) => {
        try {
            const { data } = await api.put<ServiceCatalogDto>(`${APIRoute.Services}/${serviceId}`, payload);
            dispatch(fetchServicesAction());
            return data;
        } catch (error) {
            const message = error instanceof Error ? error.message : 'Failed to update service';
            dispatch(setError(message));
            dispatch(clearErrorAction());
            return rejectWithValue(message);
        }
    }
);

const createDoctorAction = createAsyncThunk<
    DoctorDto,
    DoctorFormData,
    { dispatch: AppDispatch; state: State; extra: AxiosInstance; rejectValue: string }
>(
    'admin/createDoctor',
    async (payload, { dispatch, extra: api, rejectWithValue }) => {
        try {
            const formData = new FormData();
            formData.append('first_name', payload.first_name);
            formData.append('last_name', payload.last_name);
            formData.append('specialization_id', String(payload.specialization_id));
            if (payload.user_id) {
                formData.append('user_id', payload.user_id);
            }
            if (payload.login) {
                formData.append('login', payload.login);
            }
            if (payload.password) {
                formData.append('password', payload.password);
            }
            if (payload.avatar) {
                formData.append('avatar', payload.avatar);
            }
            const { data } = await api.post<DoctorDto>(APIRoute.Doctors, formData, {
                headers: { 'Content-Type': 'multipart/form-data' },
            });
            dispatch(fetchDoctorsAction());
            return data;
        } catch (error) {
            const message = error instanceof Error ? error.message : 'Failed to create doctor';
            dispatch(setError(message));
            dispatch(clearErrorAction());
            return rejectWithValue(message);
        }
    }
);

const updateDoctorDataAction = createAsyncThunk<
    DoctorDto,
    { doctorId: string; payload: DoctorFormData },
    { dispatch: AppDispatch; state: State; extra: AxiosInstance; rejectValue: string }
>(
    'admin/updateDoctor',
    async ({ doctorId, payload }, { dispatch, extra: api, rejectWithValue }) => {
        try {
            const formData = new FormData();
            formData.append('first_name', payload.first_name);
            formData.append('last_name', payload.last_name);
            formData.append('specialization_id', String(payload.specialization_id));
            if (payload.user_id) {
                formData.append('user_id', payload.user_id);
            }
            if (payload.avatar) {
                formData.append('avatar', payload.avatar);
            }
            const { data } = await api.put<DoctorDto>(`${APIRoute.Doctors}/${doctorId}`, formData, {
                headers: { 'Content-Type': 'multipart/form-data' },
            });
            dispatch(fetchDoctorsAction());
            return data;
        } catch (error) {
            const message = error instanceof Error ? error.message : 'Failed to update doctor';
            dispatch(setError(message));
            dispatch(clearErrorAction());
            return rejectWithValue(message);
        }
    }
);

const deleteDoctorAction = createAsyncThunk<
    void,
    { doctorId: string },
    { dispatch: AppDispatch; state: State; extra: AxiosInstance; rejectValue: string }
>(
    'admin/deleteDoctor',
    async ({ doctorId }, { dispatch, extra: api, rejectWithValue }) => {
        try {
            await api.delete(`${APIRoute.Doctors}/${doctorId}`);
            dispatch(fetchDoctorsAction());
        } catch (error) {
            const message = error instanceof Error ? error.message : 'Failed to delete doctor';
            dispatch(setError(message));
            dispatch(clearErrorAction());
            return rejectWithValue(message);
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
    fetchDoctorsAction,
    fetchDoctorSlotsAction,
    fetchDoctorAppointmentsAction,
    fetchClientAppointmentsAction,
    createAppointmentAction,
    cancelAppointmentAction,
    fetchDoctorSchedulesAction,
    saveDoctorScheduleAction,
    fetchDoctorScheduleOverridesAction,
    saveDoctorScheduleOverrideAction,
    deleteDoctorScheduleOverrideAction,
    publishDoctorSlotsAction,
    fetchUsersAction,
    fetchSpecializationsAction,
    fetchServicesAction,
    fetchDoctorsByServiceAction,
    createServiceAction,
    updateServiceAction,
    createDoctorAction,
    updateDoctorDataAction,
    deleteDoctorAction,
}
