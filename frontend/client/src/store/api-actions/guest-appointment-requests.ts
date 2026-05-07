import { createAsyncThunk } from '@reduxjs/toolkit'
import type { AxiosInstance } from 'axios'
import { APIRoute } from '../../const'
import type { AppDispatch, State } from '../../types/state'
import { setError } from '../action'
import { clearErrorAction } from './common'

export const createGuestAppointmentRequestAction = createAsyncThunk<
  void,
  { fullName: string; phoneNumber: string },
  { dispatch: AppDispatch; state: State; extra: AxiosInstance; rejectValue: string }
>(
  'guestAppointmentRequests/create',
  async (payload, { dispatch, extra: api, rejectWithValue }) => {
    try {
      await api.post(APIRoute.GuestAppointmentRequests, payload)
    } catch (error) {
      const msg = error instanceof Error ? error.message : 'Не удалось отправить заявку'
      dispatch(setError(msg))
      dispatch(clearErrorAction())
      return rejectWithValue(msg)
    }
  },
)

