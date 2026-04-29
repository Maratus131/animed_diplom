import { createAction } from "@reduxjs/toolkit";
import { AuthorizationStatusType } from "../types/authorization-status";
import { UserData } from "../types/user-data";
import { ClientInfo } from "../types/client-info";
import { AppointmentDto, DoctorSlotDto } from "../types/appointment";
import { AdminUserOption, DoctorDto, SpecializationOption } from "../types/doctor";
import { DiaryNoteDto, PetDtoResponse } from "../types/pet-info";
import { DoctorScheduleDto, DoctorScheduleOverrideDto } from "../types/schedule";
import { ServiceCatalogDto } from "../types/service";

const setError = createAction('setError', (error: string | null) => ({
    payload: error
}));

const setAuthorizationStatus = createAction(
    'setAuthorizationStatus',
    (status: AuthorizationStatusType) => ({
        payload: status,
    }),
);

const setUserData = createAction<UserData | null>('user/setUserData');

const setClientInfo = createAction<ClientInfo | null>('client/setClientInfo');
const setClientInfoLoading = createAction<boolean>('client/setClientInfoLoading');
const setPetsInfo = createAction<PetDtoResponse[]>('pets/setPetsInfo');
const updatePetInfo = createAction<PetDtoResponse>('pets/updatePetInfo');
const setPetsInfoLoading = createAction<boolean>('pets/setPetsInfoLoading');
const setPetGalleryLoading = createAction<boolean>('pets/setPetGalleryLoading');
const setDiaryNotes = createAction('diary/setDiaryNotes', (notes: DiaryNoteDto[]) => ({
    payload: notes,
}));
const setDiaryLoading = createAction<boolean>('diary/setDiaryLoading');
const setDoctors = createAction<DoctorDto[]>('doctors/setDoctors');
const setDoctorsLoading = createAction<boolean>('doctors/setDoctorsLoading');
const setDoctorInfo = createAction<DoctorDto | null>('doctors/setDoctorInfo');
const setDoctorInfoLoading = createAction<boolean>('doctors/setDoctorInfoLoading');
const setDoctorSlots = createAction<DoctorSlotDto[]>('slots/setDoctorSlots');
const setDoctorSlotsLoading = createAction<boolean>('slots/setDoctorSlotsLoading');
const setDoctorAppointments = createAction<AppointmentDto[]>('appointments/setDoctorAppointments');
const setDoctorAppointmentsLoading = createAction<boolean>('appointments/setDoctorAppointmentsLoading');
const setClientAppointments = createAction<AppointmentDto[]>('appointments/setClientAppointments');
const setClientAppointmentsLoading = createAction<boolean>('appointments/setClientAppointmentsLoading');
const setDoctorSchedules = createAction<DoctorScheduleDto[]>('doctors/setDoctorSchedules');
const setDoctorSchedulesLoading = createAction<boolean>('doctors/setDoctorSchedulesLoading');
const setDoctorScheduleOverrides = createAction<DoctorScheduleOverrideDto[]>('doctors/setDoctorScheduleOverrides');
const setDoctorScheduleOverridesLoading = createAction<boolean>('doctors/setDoctorScheduleOverridesLoading');
const setAdminUsers = createAction<AdminUserOption[]>('admin/setAdminUsers');
const setAdminUsersLoading = createAction<boolean>('admin/setAdminUsersLoading');
const setSpecializations = createAction<SpecializationOption[]>('admin/setSpecializations');
const setSpecializationsLoading = createAction<boolean>('admin/setSpecializationsLoading');
const setServices = createAction<ServiceCatalogDto[]>('services/setServices');
const setServicesLoading = createAction<boolean>('services/setServicesLoading');
const resetAppState = createAction('app/resetAppState');

export {
    setAuthorizationStatus,
    setError,
    setUserData,
    setClientInfo,
    setClientInfoLoading,
    setPetsInfo,
    updatePetInfo,
    setPetsInfoLoading,
    setPetGalleryLoading,
    setDiaryNotes,
    setDiaryLoading,
    setDoctors,
    setDoctorsLoading,
    setDoctorInfo,
    setDoctorInfoLoading,
    setDoctorSlots,
    setDoctorSlotsLoading,
    setDoctorAppointments,
    setDoctorAppointmentsLoading,
    setClientAppointments,
    setClientAppointmentsLoading,
    setDoctorSchedules,
    setDoctorSchedulesLoading,
    setDoctorScheduleOverrides,
    setDoctorScheduleOverridesLoading,
    setAdminUsers,
    setAdminUsersLoading,
    setSpecializations,
    setSpecializationsLoading,
    setServices,
    setServicesLoading,
    resetAppState,
};
