import { createAsyncThunk } from '@reduxjs/toolkit'
import type { AxiosInstance } from 'axios'
import { APIRoute } from '../../const'
import type { GuestAppointmentRequestDto, ProcessGuestAppointmentRequestPayload } from '../../types/guest-appointment-request'
import type { AppDispatch, State } from '../../types/state'
import {
  setError,
  setGuestAppointmentRequests,
  setGuestAppointmentRequestsLoading,
  setNotice,
  updateGuestAppointmentRequest,
} from '../action'
import { clearErrorAction, clearNoticeAction } from './common'

type CreateGuestAppointmentRequestPayload =
  | { fullName: string; phoneNumber: string }
  | { full_name: string; phone_number: string }

export const fetchGuestAppointmentRequestsAction = createAsyncThunk<
  void,
  undefined,
  { dispatch: AppDispatch; state: State; extra: AxiosInstance; rejectValue: string }
>(
  'guestAppointmentRequests/fetch',
  async (_arg, { dispatch, extra: api, rejectWithValue }) => {
    dispatch(setGuestAppointmentRequestsLoading(true))
    try {
      const { data } = await api.get<GuestAppointmentRequestDto[]>(APIRoute.GuestAppointmentRequests)
      dispatch(setGuestAppointmentRequests(data))
    } catch (error) {
      dispatch(setGuestAppointmentRequests([]))
      const msg = error instanceof Error ? error.message : 'Не удалось загрузить заявки'
      dispatch(setError(msg))
      dispatch(clearErrorAction())
      return rejectWithValue(msg)
    } finally {
      dispatch(setGuestAppointmentRequestsLoading(false))
    }
  },
)

export const createGuestAppointmentRequestAction = createAsyncThunk<
  void,
  CreateGuestAppointmentRequestPayload,
  { dispatch: AppDispatch; state: State; extra: AxiosInstance; rejectValue: string }
>(
  'guestAppointmentRequests/create',
  async (payload, { dispatch, extra: api, rejectWithValue }) => {
    try {
      const fullName = 'fullName' in payload ? payload.fullName : payload.full_name
      const phoneNumber = 'phoneNumber' in payload ? payload.phoneNumber : payload.phone_number

      await api.post(APIRoute.GuestAppointmentRequests, {
        full_name: fullName,
        phone_number: phoneNumber,
      })
    } catch (error) {
      const msg = error instanceof Error ? error.message : 'Не удалось отправить заявку'
      dispatch(setError(msg))
      dispatch(clearErrorAction())
      return rejectWithValue(msg)
    }
  },
)

export const processGuestAppointmentRequestAction = createAsyncThunk<
  GuestAppointmentRequestDto,
  ProcessGuestAppointmentRequestPayload,
  { dispatch: AppDispatch; state: State; extra: AxiosInstance; rejectValue: string }
>(
  'guestAppointmentRequests/process',
  async ({ requestId, adminComment }, { dispatch, extra: api, rejectWithValue }) => {
    try {
      const { data } = await api.patch<GuestAppointmentRequestDto>(
        `${APIRoute.GuestAppointmentRequests}/${requestId}/process`,
        { admin_comment: adminComment?.trim() || null },
      )
      dispatch(updateGuestAppointmentRequest(data))
      dispatch(setNotice('Заявка отмечена как обработанная'))
      dispatch(clearNoticeAction())
      return data
    } catch (error) {
      const msg = error instanceof Error ? error.message : 'Не удалось обработать заявку'
      dispatch(setError(msg))
      dispatch(clearErrorAction())
      return rejectWithValue(msg)
    }
  },
)
