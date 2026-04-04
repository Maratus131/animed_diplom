import type { ChangeEvent, FormEvent } from 'react'
import { useState } from 'react'
import { Link } from 'react-router-dom'
import '../login-form/login-form.css'
import './register-form.css'

function RegisterForm() {
	const [phone, setPhone] = useState('')
	const [error, setError] = useState('')

	const handlePhoneChange = (event: ChangeEvent<HTMLInputElement>) => {
		let value = event.target.value.replace(/\D/g, '')

		if (value.startsWith('8')) {
			value = `7${value.slice(1)}`
		}

		if (value.length > 0 && !value.startsWith('7')) {
			value = `7${value}`
		}

		setPhone(value.slice(0, 11))
		setError('')
	}

	const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
		event.preventDefault()

		if (phone.length !== 11) {
			setError('Введите корректный номер телефона из 11 цифр')
		}
	}

	return (
		<form className="auth-form auth-form--register" onSubmit={handleSubmit}>
			<div className="auth-form__fields auth-form__fields--register">
				<label className="auth-form__field">
					<span className="auth-form__label">Имя</span>
					<span className="auth-form__control">
						<span className="auth-form__icon" aria-hidden="true">
							<svg viewBox="0 0 24 24" fill="none">
								<path d="M12 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8Z" />
								<path d="M5 20a7 7 0 0 1 14 0" />
							</svg>
						</span>
						<input className="auth-form__input" type="text" name="firstName" placeholder="Введите ваше имя" required />
					</span>
				</label>

				<label className="auth-form__field">
					<span className="auth-form__label">Фамилия</span>
					<span className="auth-form__control">
						<span className="auth-form__icon" aria-hidden="true">
							<svg viewBox="0 0 24 24" fill="none">
								<path d="M12 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8Z" />
								<path d="M5 20a7 7 0 0 1 14 0" />
							</svg>
						</span>
						<input className="auth-form__input" type="text" name="lastName" placeholder="Введите вашу фамилию" required />
					</span>
				</label>

				<label className="auth-form__field">
					<span className="auth-form__label">Номер телефона</span>
					<span className="auth-form__control">
						<span className="auth-form__icon" aria-hidden="true">
							<svg viewBox="0 0 24 24" fill="none">
								<path d="M6 4h12v16H6z" />
								<path d="M10 18h4" />
							</svg>
						</span>
						<input
							className="auth-form__input"
							type="tel"
							name="phone"
							value={phone}
							onChange={handlePhoneChange}
							placeholder="Введите ваш номер телефона"
							required
						/>
					</span>
				</label>

				<label className="auth-form__field">
					<span className="auth-form__label">Email</span>
					<span className="auth-form__control">
						<span className="auth-form__icon" aria-hidden="true">
							<svg viewBox="0 0 24 24" fill="none">
								<rect x="3" y="5" width="18" height="14" rx="3" />
								<path d="M4.5 7.5L12 13l7.5-5.5" />
							</svg>
						</span>
						<input className="auth-form__input" type="email" name="email" placeholder="Введите ваш Email" required />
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
						<input className="auth-form__input" type="password" name="password" placeholder="Введите ваш пароль" required />
					</span>
				</label>

				<label className="auth-form__field">
					<span className="auth-form__label auth-form__label--compact">Повторите пароль</span>
					<span className="auth-form__control">
						<span className="auth-form__icon" aria-hidden="true">
							<svg viewBox="0 0 24 24" fill="none">
								<path d="M7.5 10.5V8a4.5 4.5 0 0 1 9 0v2.5" />
								<rect x="5" y="10.5" width="14" height="10" rx="3" />
							</svg>
						</span>
						<input className="auth-form__input" type="password" name="confirmPassword" placeholder="Повторите пароль" required />
					</span>
				</label>
			</div>

			{error && <p className="auth-form__error">{error}</p>}

			<button className="auth-form__submit auth-form__submit--register" type="submit">
				Зарегистрироваться
			</button>

			<p className="auth-form__footer auth-form__footer--register">
				Уже есть аккаунт?{' '}
				<Link to="/login" className="auth-form__footer-link">
					Войти
				</Link>
			</p>
		</form>
	)
}

export { RegisterForm }
