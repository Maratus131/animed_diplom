import { createAsyncThunk } from '@reduxjs/toolkit'
import { store } from '../index'
import { TIMEOUT_SHOW_ERROR } from '../../const'
import { setError } from '../action'

const clearErrorAction = createAsyncThunk('clearError', () => {
	setTimeout(() => store.dispatch(setError(null)), TIMEOUT_SHOW_ERROR)
})

export { clearErrorAction }
