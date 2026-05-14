import type { ChangeEvent, FormEvent } from 'react'
import { useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import './login-form.css'
import { useAppDispatch } from '../../hooks'
import { checkAuthAction, loginAction } from '../../store/api-actions/auth'

function LoginForm() {
  const dispatch = useAppDispatch()

  const loginRef = useRef<HTMLInputElement | null>(null)
  const passwordRef = useRef<HTMLInputElement | null>(null)

  const [localError, setLocalError] = useState<string>('')

  const clearErrors = () => {
    setLocalError('')
  }

  const handleInputChange = (_evt: ChangeEvent<HTMLInputElement>) => {
    clearErrors()
  }

  const handleSubmit = async (evt: FormEvent<HTMLFormElement>) => {
    evt.preventDefault()

    const login = loginRef.current?.value.trim() ?? ''
    const password = passwordRef.current?.value ?? ''

    if (!login || !password) {
      setLocalError('Введите логин и пароль')
      return
    }

    clearErrors()

    try {
      await dispatch(loginAction({ login, password })).unwrap()
      await dispatch(checkAuthAction()).unwrap()
    } catch (e: unknown) {
      const fromPayload =
        typeof e === 'object' &&
          e !== null &&
          'payload' in e &&
          typeof (e as { payload: unknown }).payload === 'string'
          ? (e as { payload: string }).payload
          : null

      setLocalError(
        fromPayload ?? (e instanceof Error ? e.message : 'Неверный логин или пароль'),
      )
    }
  }

  return (
    <form className="auth-form auth-form--login" method="post" onSubmit={handleSubmit}>
      <div className="auth-form__fields">
        <label className="auth-form__field">
          <span className="auth-form__label">Логин</span>
          <span className="auth-form__control">
            <span className="auth-form__icon" aria-hidden="true">
              <svg viewBox="0 0 24 24" fill="none">
                <rect x="3" y="5" width="18" height="14" rx="3" />
                <path d="M4.5 7.5L12 13l7.5-5.5" />
              </svg>
            </span>
            <input
              ref={loginRef}
              className="auth-form__input"
              name="login"
              type="text"
              placeholder="Введите ваш логин"
              onChange={handleInputChange}
              required
            />
          </span>
        </label>

        <label className="auth-form__field">
          <span className="auth-form__label">Пароль</span>
          <span className="auth-form__control">
            <span className="auth-form__icon" aria-hidden="true">
              <svg viewBox="0 0 24 24" fill="none">
                <path d="M7.5 10.5V8a4.5 4.5 0 0 1 9 0v2.5" />
                <rect x="5" y="10.5" width="14" height="10" rx="3" />
              </svg>
            </span>
            <input
              ref={passwordRef}
              className="auth-form__input"
              type="password"
              name="password"
              placeholder="Введите ваш пароль"
              onChange={handleInputChange}
              required
            />
          </span>
        </label>
      </div>

      {localError && (
        <p className="auth-form__error" role="alert">
          {localError}
        </p>
      )}

      <Link to="/forgot-password" className="auth-form__hint auth-form__hint--right">
        Забыли пароль?
      </Link>

      <button className="auth-form__submit auth-form__submit--login" type="submit">
        Войти
      </button>

      <p className="auth-form__footer">
        Нет аккаунта?{' '}
        <Link to="/register" className="auth-form__footer-link">
          Зарегистрироваться
        </Link>
      </p>
    </form>
  )
}

export { LoginForm }
