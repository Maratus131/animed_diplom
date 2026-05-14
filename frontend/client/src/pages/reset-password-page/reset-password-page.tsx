import { useMemo, useState, type FormEvent } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import { AuthLayout } from '../../components/auth-layout/auth-layout'
import { AppRoute } from '../../const'
import { useAppDispatch } from '../../hooks'
import { processErrorHandle } from '../../services/process-error-handle'
import { confirmPasswordResetAction } from '../../store/api-actions/password'

function getTokenFromSearch(search: string) {
	const params = new URLSearchParams(search)
	const token = params.get('token')
	return token ? token.trim() : ''
}

function ResetPasswordPage() {
	const dispatch = useAppDispatch()
	const location = useLocation()
	const navigate = useNavigate()

	const token = useMemo(() => getTokenFromSearch(location.search), [location.search])
	const [newPassword, setNewPassword] = useState('')
	const [isSubmitting, setIsSubmitting] = useState(false)
	const [success, setSuccess] = useState(false)

	const handleSubmit = async (evt: FormEvent<HTMLFormElement>) => {
		evt.preventDefault()

		if (!token) {
			processErrorHandle('Ссылка недействительна: отсутствует токен')
			return
		}

		const trimmedPassword = newPassword.trim()
		if (!trimmedPassword) {
			return
		}
		if (trimmedPassword.length < 8) {
			processErrorHandle('Пароль должен быть не короче 8 символов')
			return
		}

		setIsSubmitting(true)
		try {
			const resultAction = await dispatch(confirmPasswordResetAction({ token, new_password: trimmedPassword }))
			if (confirmPasswordResetAction.fulfilled.match(resultAction)) {
				setSuccess(true)
				window.setTimeout(() => navigate(AppRoute.Login), 800)
				return
			}

			processErrorHandle(resultAction.payload ?? 'Не удалось сбросить пароль')
		} catch (error) {
			processErrorHandle(error instanceof Error ? error.message : 'Не удалось сбросить пароль')
		} finally {
			setIsSubmitting(false)
		}
	}

	return (
		<AuthLayout mode="login">
			<p className="auth-form__hint" style={{ marginTop: 0 }}>
				{success ? 'Пароль обновлён. Сейчас перенаправим на вход.' : 'Придумайте новый пароль.'}
			</p>

			<form className="auth-form" onSubmit={handleSubmit}>
				<div className="auth-form__fields">
					<label className="auth-form__field">
						<span className="auth-form__label">Новый пароль</span>
						<span className="auth-form__control">
							<span className="auth-form__icon" aria-hidden="true">
								<svg viewBox="0 0 24 24" fill="none">
									<path d="M7.5 10.5V8a4.5 4.5 0 0 1 9 0v2.5" />
									<rect x="5" y="10.5" width="14" height="10" rx="3" />
								</svg>
							</span>
							<input
								className="auth-form__input"
								type="password"
								name="new_password"
								placeholder="Введите новый пароль"
								value={newPassword}
								onChange={(event) => setNewPassword(event.target.value)}
								required
							/>
						</span>
					</label>
				</div>

				<button className="auth-form__submit auth-form__submit--login" type="submit" disabled={isSubmitting || !token}>
					{isSubmitting ? 'Сохранение...' : 'Сохранить пароль'}
				</button>

				<p className="auth-form__footer">
					<Link to={AppRoute.Login} className="auth-form__footer-link">
						Вернуться ко входу
					</Link>
				</p>
			</form>
		</AuthLayout>
	)
}

export default ResetPasswordPage
