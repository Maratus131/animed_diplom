import { createAsyncThunk } from '@reduxjs/toolkit'
import { store } from '../index'
import { TIMEOUT_SHOW_ERROR } from '../../const'
import { setError, setNotice } from '../action'

const clearErrorAction = createAsyncThunk('clearError', () => {
	setTimeout(() => store.dispatch(setError(null)), TIMEOUT_SHOW_ERROR)
})

const clearNoticeAction = createAsyncThunk('clearNotice', () => {
	setTimeout(() => store.dispatch(setNotice(null)), TIMEOUT_SHOW_ERROR)
})

export { clearErrorAction, clearNoticeAction }
