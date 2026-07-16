import { useState, type FormEvent } from 'react'
import { Link } from 'react-router-dom'
import { AuthLayout } from '../../components/auth-layout/auth-layout'
import { AppRoute } from '../../const'
import { useAppDispatch } from '../../hooks'
import { processErrorHandle } from '../../services/process-error-handle'
import { requestPasswordResetAction } from '../../store/api-actions/password'
import './forgot-password-page.css'

function ForgotPasswordPage() {
	const dispatch = useAppDispatch()
	const [email, setEmail] = useState('')
	const [isSubmitting, setIsSubmitting] = useState(false)
	const [success, setSuccess] = useState(false)
	const [emailError, setEmailError] = useState('')

	const handleSubmit = async (evt: FormEvent<HTMLFormElement>) => {
		evt.preventDefault()
		const trimmed = email.trim()
		if (!trimmed) {
			return
		}

		setEmailError('')
		setIsSubmitting(true)
		try {
			const resultAction = await dispatch(requestPasswordResetAction({ email: trimmed }))
			if (requestPasswordResetAction.fulfilled.match(resultAction)) {
				setSuccess(true)
				return
			}

			if (resultAction.payload === 'Email не найден') {
				setEmailError('Email не существует')
				return
			}

			processErrorHandle(resultAction.payload ?? 'Не удалось отправить письмо')
		} catch (error) {
			processErrorHandle(error instanceof Error ? error.message : 'Не удалось отправить письмо')
		} finally {
			setIsSubmitting(false)
		}
	}

	return (
		<AuthLayout mode="login">
			<p className="auth-form__hint" style={{ marginTop: 0 }}>
				{success
					? 'Запрос отправлен. Проверьте почту — ссылка действует 15 минут.'
					: 'Введите email, указанный при регистрации. Мы отправим ссылку для сброса пароля (на 15 минут).'}
			</p>

			<form className="auth-form" onSubmit={handleSubmit}>
				<div className="auth-form__fields">
					<label className="auth-form__field">
						<span className="auth-form__label">Email</span>
						<span className="auth-form__control">
							<span className="auth-form__icon" aria-hidden="true">
								<svg viewBox="0 0 24 24" fill="none">
									<rect x="3" y="5" width="18" height="14" rx="3" />
									<path d="M4.5 7.5L12 13l7.5-5.5" />
								</svg>
							</span>
							<input
								className="auth-form__input"
								type="email"
								name="email"
								placeholder="Введите email"
								value={email}
								onChange={(event) => {
									setEmail(event.target.value)
									if (emailError) {
										setEmailError('')
									}
								}}
								required
							/>
						</span>
					</label>
					{emailError ? (
						<p className="forgot-password-page__error" role="alert">
							{emailError}
						</p>
					) : null}
				</div>

				<button className="auth-form__submit auth-form__submit--login" type="submit" disabled={isSubmitting}>
					{isSubmitting ? 'Отправка...' : 'Отправить ссылку'}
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

export default ForgotPasswordPage
