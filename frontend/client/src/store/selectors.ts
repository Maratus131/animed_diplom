import { State } from "../types/state.ts";
import { AuthorizationStatusType } from "../types/authorization-status";
import { DoctorSlotDto } from "../types/appointment.ts";
import { AdminUserOption, DoctorDto, SpecializationOption } from "../types/doctor.ts";
import { UserData } from "../types/user-data";
import { PetDtoResponse } from "../types/pet-info";
import { DoctorScheduleDto, DoctorScheduleOverrideDto } from "../types/schedule.ts";

export const getAuthorizationStatus = (state: State): AuthorizationStatusType => state.authorizationStatus;

export const getUserData = (state: State): UserData | null => state.userData;
export const getPetsInfo = (state: State): PetDtoResponse[] => state.petsInfo;
export const getPetsInfoLoading = (state: State): boolean => state.isPetsInfoLoading;
export const getPetGalleryLoading = (state: State): boolean => state.isPetGalleryLoading;
export const getDoctors = (state: State): DoctorDto[] => state.doctors;
export const getDoctorsLoading = (state: State): boolean => state.isDoctorsLoading;
export const getDoctorSlots = (state: State): DoctorSlotDto[] => state.doctorSlots;
export const getDoctorSlotsLoading = (state: State): boolean => state.isDoctorSlotsLoading;
export const getDoctorSchedules = (state: State): DoctorScheduleDto[] => state.doctorSchedules;
export const getDoctorSchedulesLoading = (state: State): boolean => state.isDoctorSchedulesLoading;
export const getDoctorScheduleOverrides = (state: State): DoctorScheduleOverrideDto[] => state.doctorScheduleOverrides;
export const getDoctorScheduleOverridesLoading = (state: State): boolean => state.isDoctorScheduleOverridesLoading;
export const getAdminUsers = (state: State): AdminUserOption[] => state.adminUsers;
export const getAdminUsersLoading = (state: State): boolean => state.isAdminUsersLoading;
export const getSpecializations = (state: State): SpecializationOption[] => state.specializations;
export const getSpecializationsLoading = (state: State): boolean => state.isSpecializationsLoading;
