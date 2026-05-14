import { createReducer } from "@reduxjs/toolkit";
import { AuthorizationStatusType } from "../types/authorization-status";
import { AuthorizationStatus } from "../const";
import { resetAppState, setAdminDashboardStats, setAdminDashboardStatsLoading, setAdminUsers, setAdminUsersLoading, setAuthorizationStatus, setClientAppointments, setClientAppointmentsLoading, setClientInfo, setClientInfoLoading, setDiaryLoading, setDiaryNotes, setDoctorAppointments, setDoctorAppointmentsLoading, setDoctorScheduleOverrides, setDoctorScheduleOverridesLoading, setDoctorSchedules, setDoctorSchedulesLoading, setDoctorSlots, setDoctorSlotsLoading, setDoctors, setDoctorsLoading, setDoctorInfo, setDoctorInfoLoading, setError, setGuestAppointmentRequests, setGuestAppointmentRequestsLoading, setPetGalleryLoading, setPetsInfo, setPetsInfoLoading, setServices, setServicesLoading, setSpecializations, setSpecializationsLoading, setUserData, updateGuestAppointmentRequest, removeGuestAppointmentRequest, updatePetInfo } from "./action";
import { AppointmentDto, DoctorSlotDto } from "../types/appointment";
import { AdminUserOption, DoctorDto, SpecializationOption } from "../types/doctor";
import { UserData } from "../types/user-data";
import { ClientInfo } from "../types/client-info";
import { DiaryNoteDto, PetDtoResponse } from "../types/pet-info";
import { DoctorScheduleDto, DoctorScheduleOverrideDto } from "../types/schedule";
import { ServiceCatalogDto } from "../types/service";
import { AdminDashboardStatsDto } from "../types/admin-statistics";
import { GuestAppointmentRequestDto } from "../types/guest-appointment-request";
import type { ChatItem } from "./action";
import {
  addChatItem,
  clearChatItems,
  removeChatTyping,
  setChatHasGreeted,
  setChatOpen,
  setChatSending,
  setChatSessionId,
} from "./action";
import { setNotice } from "./action";

export type InitialState = {
  authorizationStatus: AuthorizationStatusType;
  error: string | null;
  notice: string | null;
  userData: UserData | null;
  clientInfo: ClientInfo | null;
  isClientInfoLoading: boolean;
  petsInfo: PetDtoResponse[];
  isPetsInfoLoading: boolean;
  isPetGalleryLoading: boolean;
  diaryNotes: DiaryNoteDto[];
  isDiaryLoading: boolean;
  doctors: DoctorDto[];
  isDoctorsLoading: boolean;
  doctorInfo: DoctorDto | null;
  isDoctorInfoLoading: boolean;
  doctorSlots: DoctorSlotDto[];
  isDoctorSlotsLoading: boolean;
  doctorAppointments: AppointmentDto[];
  isDoctorAppointmentsLoading: boolean;
  clientAppointments: AppointmentDto[];
  isClientAppointmentsLoading: boolean;
  doctorSchedules: DoctorScheduleDto[];
  isDoctorSchedulesLoading: boolean;
  doctorScheduleOverrides: DoctorScheduleOverrideDto[];
  isDoctorScheduleOverridesLoading: boolean;
  adminUsers: AdminUserOption[];
  isAdminUsersLoading: boolean;
  adminDashboardStats: AdminDashboardStatsDto | null;
  isAdminDashboardStatsLoading: boolean;
  guestAppointmentRequests: GuestAppointmentRequestDto[];
  isGuestAppointmentRequestsLoading: boolean;
  specializations: SpecializationOption[];
  isSpecializationsLoading: boolean;
  services: ServiceCatalogDto[];
  isServicesLoading: boolean;
  chatIsOpen: boolean;
  chatIsSending: boolean;
  chatSessionId: string | null;
  chatHasGreeted: boolean;
  chatItems: ChatItem[];
}

const initialState: InitialState = {
  authorizationStatus: AuthorizationStatus.Unknown,
  error: null,
  notice: null,
  userData: null,
  clientInfo: null,
  isClientInfoLoading: false,
  petsInfo: [],
  isPetsInfoLoading: false,
  isPetGalleryLoading: false,
  diaryNotes: [],
  isDiaryLoading: false,
  doctors: [],
  isDoctorsLoading: false,
  doctorInfo: null,
  isDoctorInfoLoading: false,
  doctorSlots: [],
  isDoctorSlotsLoading: false,
  doctorAppointments: [],
  isDoctorAppointmentsLoading: false,
  clientAppointments: [],
  isClientAppointmentsLoading: false,
  doctorSchedules: [],
  isDoctorSchedulesLoading: false,
  doctorScheduleOverrides: [],
  isDoctorScheduleOverridesLoading: false,
  adminUsers: [],
  isAdminUsersLoading: false,
  adminDashboardStats: null,
  isAdminDashboardStatsLoading: false,
  guestAppointmentRequests: [],
  isGuestAppointmentRequestsLoading: false,
  specializations: [],
  isSpecializationsLoading: false,
  services: [],
  isServicesLoading: false,
  chatIsOpen: false,
  chatIsSending: false,
  chatSessionId: null,
  chatHasGreeted: false,
  chatItems: [],
};

const reducer = createReducer(initialState, (builder) => {
  builder
    .addCase(resetAppState, () => initialState)
    .addCase(setError, (state, action) => {
      state.error = action.payload;
    })
    .addCase(setNotice, (state, action) => {
      state.notice = action.payload;
    })
    .addCase(setAuthorizationStatus, (state, action) => {
      state.authorizationStatus = action.payload;
    })
    .addCase(setUserData, (state, action) => {
      state.userData = action.payload;
    })
    .addCase(setClientInfo, (state, action) => {
      state.clientInfo = action.payload;
    })
    .addCase(setClientInfoLoading, (state, action) => {
      state.isClientInfoLoading = action.payload;
    })
    .addCase(setPetsInfo, (state, action) => {
      state.petsInfo = action.payload;
    })
    .addCase(updatePetInfo, (state, action) => {
      const petIndex = state.petsInfo.findIndex((pet) => pet.id === action.payload.id);

      if (petIndex === -1) {
        state.petsInfo.push(action.payload);
        return;
      }

      state.petsInfo[petIndex] = action.payload;
    })
    .addCase(setPetsInfoLoading, (state, action) => {
      state.isPetsInfoLoading = action.payload;
    })
    .addCase(setPetGalleryLoading, (state, action) => {
      state.isPetGalleryLoading = action.payload;
    })
    .addCase(setDiaryNotes, (state, action) => {
      state.diaryNotes = action.payload;
    })
    .addCase(setDiaryLoading, (state, action) => {
      state.isDiaryLoading = action.payload;
    })
    .addCase(setDoctors, (state, action) => {
      state.doctors = action.payload;
    })
    .addCase(setDoctorsLoading, (state, action) => {
      state.isDoctorsLoading = action.payload;
    })
    .addCase(setDoctorInfo, (state, action) => {
      state.doctorInfo = action.payload;
    })
    .addCase(setDoctorInfoLoading, (state, action) => {
      state.isDoctorInfoLoading = action.payload;
    })
    .addCase(setDoctorSlots, (state, action) => {
      state.doctorSlots = action.payload;
    })
    .addCase(setDoctorSlotsLoading, (state, action) => {
      state.isDoctorSlotsLoading = action.payload;
    })
    .addCase(setDoctorAppointments, (state, action) => {
      state.doctorAppointments = action.payload;
    })
    .addCase(setDoctorAppointmentsLoading, (state, action) => {
      state.isDoctorAppointmentsLoading = action.payload;
    })
    .addCase(setClientAppointments, (state, action) => {
      state.clientAppointments = action.payload;
    })
    .addCase(setClientAppointmentsLoading, (state, action) => {
      state.isClientAppointmentsLoading = action.payload;
    })
    .addCase(setDoctorSchedules, (state, action) => {
      state.doctorSchedules = action.payload;
    })
    .addCase(setDoctorSchedulesLoading, (state, action) => {
      state.isDoctorSchedulesLoading = action.payload;
    })
    .addCase(setDoctorScheduleOverrides, (state, action) => {
      state.doctorScheduleOverrides = action.payload;
    })
    .addCase(setDoctorScheduleOverridesLoading, (state, action) => {
      state.isDoctorScheduleOverridesLoading = action.payload;
    })
    .addCase(setAdminUsers, (state, action) => {
      state.adminUsers = action.payload;
    })
    .addCase(setAdminUsersLoading, (state, action) => {
      state.isAdminUsersLoading = action.payload;
    })
    .addCase(setAdminDashboardStats, (state, action) => {
      state.adminDashboardStats = action.payload;
    })
    .addCase(setAdminDashboardStatsLoading, (state, action) => {
      state.isAdminDashboardStatsLoading = action.payload;
    })
    .addCase(setGuestAppointmentRequests, (state, action) => {
      state.guestAppointmentRequests = action.payload;
    })
    .addCase(setGuestAppointmentRequestsLoading, (state, action) => {
      state.isGuestAppointmentRequestsLoading = action.payload;
    })
    .addCase(updateGuestAppointmentRequest, (state, action) => {
      const requestIndex = state.guestAppointmentRequests.findIndex((request) => request.id === action.payload.id);

      if (requestIndex === -1) {
        state.guestAppointmentRequests.unshift(action.payload);
        return;
      }

      state.guestAppointmentRequests[requestIndex] = action.payload;
    })
    .addCase(removeGuestAppointmentRequest, (state, action) => {
      state.guestAppointmentRequests = state.guestAppointmentRequests.filter((request) => request.id !== action.payload);
    })
    .addCase(setSpecializations, (state, action) => {
      state.specializations = action.payload;
    })
    .addCase(setSpecializationsLoading, (state, action) => {
      state.isSpecializationsLoading = action.payload;
    })
    .addCase(setServices, (state, action) => {
      state.services = action.payload;
    })
    .addCase(setServicesLoading, (state, action) => {
      state.isServicesLoading = action.payload;
    })
    .addCase(setChatOpen, (state, action) => {
      state.chatIsOpen = action.payload;
    })
    .addCase(setChatSending, (state, action) => {
      state.chatIsSending = action.payload;
    })
    .addCase(setChatSessionId, (state, action) => {
      state.chatSessionId = action.payload;
    })
    .addCase(setChatHasGreeted, (state, action) => {
      state.chatHasGreeted = action.payload;
    })
    .addCase(addChatItem, (state, action) => {
      state.chatItems.push(action.payload);
    })
    .addCase(removeChatTyping, (state) => {
      state.chatItems = state.chatItems.filter((item) => item.type !== 'typing');
    })
    .addCase(clearChatItems, (state) => {
      state.chatItems = [];
      state.chatHasGreeted = false;
      state.chatIsSending = false;
      state.chatSessionId = null;
    })
});

export { reducer };
