import { Link } from 'react-router-dom'
import './login-form.css'

function LoginForm() {
	return (
		<form className="auth-form auth-form--login" method="post">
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
							name="email"
							type="email"
							placeholder="Введите ваш Email"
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
							className="auth-form__input"
							type="password"
							name="password"
							placeholder="Введите ваш пароль"
							required
						/>
					</span>
				</label>
			</div>

			<a href="#" className="auth-form__hint auth-form__hint--right">
				Забыли пароль?
			</a>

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
