import { createAsyncThunk } from '@reduxjs/toolkit'
import type { AxiosInstance } from 'axios'
import { APIRoute } from '../../const'
import type { AppDispatch, State } from '../../types/state'
import { setError } from '../action'
import { clearErrorAction } from './common'
import type { ChatMessageResponse } from '../../types/chat'

export const sendChatMessageAction = createAsyncThunk<
  ChatMessageResponse,
  { sessionId: string | null; message: string },
  { dispatch: AppDispatch; state: State; extra: AxiosInstance; rejectValue: string }
>(
  'chat/sendMessage',
  async ({ sessionId, message }, { dispatch, extra: api, rejectWithValue }) => {
    try {
      const { data } = await api.post<ChatMessageResponse>(`${APIRoute.Chat}/message`, {
        sessionId,
        message,
      })
      return data
    } catch (error) {
      const msg = error instanceof Error ? error.message : 'Не удалось отправить сообщение'
      dispatch(setError(msg))
      dispatch(clearErrorAction())
      return rejectWithValue(msg)
    }
  },
)

