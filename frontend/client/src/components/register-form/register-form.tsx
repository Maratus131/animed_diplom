import type { ChangeEvent, FormEvent } from 'react'
import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import '../login-form/login-form.css'
import './register-form.css'
import { registerClientAction } from '../../store/api-actions/auth'
import { useAppDispatch } from '../../hooks'

const SUCCESS_REDIRECT_DELAY = 1600

type RegisterFormState = {
	firstName: string;
	lastName: string;
	phoneNumber: string;
	email: string;
	login: string;
	password: string;
	confirmPassword: string;
};

const formatPhoneNumber = (value: string) => {
	// Оставляем только цифры
	let digits = value.replace(/\D/g, "");

	// Если пользователь начал ввод с 8, меняем на 7
	if (digits.startsWith("8")) {
		digits = "7" + digits.slice(1);
	}

	// Если пусто — всегда возвращаем +7
	if (!digits || digits.length === 0) return "+7 ";

	// Если первая цифра не 7 (и это не 8, которую мы уже обработали), принудительно ставим 7
	if (digits[0] !== "7") {
		digits = "7" + digits;
	}

	// Ограничиваем 11 цифрами
	digits = digits.slice(0, 11);

	// Форматируем по маске +7 (XXX) XXX-XX-XX
	let result = "+7 ";

	if (digits.length > 1) {
		result += "(" + digits.substring(1, 4);
	}
	if (digits.length >= 4) {
		result += ") " + digits.substring(4, 7);
	}
	if (digits.length >= 7) {
		result += "-" + digits.substring(7, 9);
	}
	if (digits.length >= 9) {
		result += "-" + digits.substring(9, 11);
	}

	return result;
};

function RegisterForm() {
	const dispatch = useAppDispatch();
	const navigate = useNavigate();

	const [form, setForm] = useState<RegisterFormState>({
		firstName: "",
		lastName: "",
		phoneNumber: "",
		login: "",
		password: "",
		confirmPassword: "",
		email: "",
	});


	const [error, setError] = useState("");
	const [successMessage, setSuccessMessage] = useState("");
	const [isSubmitting, setIsSubmitting] = useState(false);

	const resetMessages = () => {
		setError("");
		setSuccessMessage("");
	};

	const handleChange = (event: ChangeEvent<HTMLInputElement>) => {
		const { name, value } = event.target;

		setForm((prev) => ({
			...prev,
			// Если это телефон — форматируем, иначе — обычное значение
			[name]: name === "phoneNumber" ? formatPhoneNumber(value) : value,
		}));

		resetMessages();
	};

	const validate = () => {
		const phoneDigits = form.phoneNumber.replace(/\D/g, "");
		if (phoneDigits.length !== 11) {
			return "Введите корректный номер телефона (11 цифр)";
		}

		if (form.password.trim().length < 8) {
			return "Пароль должен быть не короче 8 символов";
		}

		if (form.password !== form.confirmPassword) {
			return "Пароли не совпадают";
		}

		return null;
	};

	const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
		event.preventDefault();

		const validationError = validate();

		if (validationError) {
			setError(validationError);
			return;
		}

		setIsSubmitting(true);
		resetMessages();

		try {
			await dispatch(registerClientAction({
				firstName: form.firstName.trim(),
				lastName: form.lastName.trim(),
				phoneNumber: form.phoneNumber.replace(/\D/g, ""),
				login: form.login.trim(),
				password: form.password,
				email: form.email.trim(),
			})).unwrap();

			setSuccessMessage("Регистрация прошла успешно. Перенаправляем на страницу входа...");

			setForm({
				firstName: "",
				lastName: "",
				phoneNumber: "",
				login: "",
				password: "",
				confirmPassword: "",
				email: "",
			});

			setTimeout(() => navigate("/login"), SUCCESS_REDIRECT_DELAY);
		} catch (submitError) {
			const message =
				typeof submitError === "string"
					? submitError
					: submitError instanceof Error
						? submitError.message
						: "Не удалось зарегистрировать пользователя";

			setError(message);
		} finally {
			setIsSubmitting(false);
		}
	};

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
						<input
							className="auth-form__input"
							type="text"
							name="firstName"
							value={form.firstName}
							onChange={handleChange}
							placeholder="Введите ваше имя"
							required
						/>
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
						<input
							className="auth-form__input"
							type="text"
							name="lastName"
							value={form.lastName}
							onChange={handleChange}
							placeholder="Введите вашу фамилию"
							required
						/>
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
							name="phoneNumber"
							value={form.phoneNumber}
							onChange={handleChange}
							placeholder="Введите ваш номер телефона"
							required
						/>
					</span>
				</label>

				<label className="auth-form__field">
					<span className="auth-form__label">Логин</span>
					<span className="auth-form__control">
						<span className="auth-form__icon" aria-hidden="true">
							<svg viewBox="0 0 24 24" fill="none">
								<path d="M12 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8Z" />
								<path d="M5 20a7 7 0 0 1 14 0" />
							</svg>
						</span>
						<input
							className="auth-form__input"
							type="text"
							name="login"
							value={form.login}
							onChange={handleChange}
							placeholder="Введите ваш логин"
							required
						/>
					</span>
				</label>

				<label className="auth-form__field">
					<span className="auth-form__label">Почта</span>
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
							value={form.email}
							onChange={handleChange}
							placeholder="Введите вашу почту"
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
							value={form.password}
							onChange={handleChange}
							placeholder="Введите ваш пароль"
							required
						/>
					</span>
				</label>

				<label className="auth-form__field">
					<span className="auth-form__label auth-form__label--compact">
						Повторите пароль
					</span>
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
							name="confirmPassword"
							value={form.confirmPassword}
							onChange={handleChange}
							placeholder="Повторите пароль"
							required
						/>
					</span>
				</label>
			</div>

			{error && (
				<p className="auth-form__error" role="alert">
					{error}
				</p>
			)}

			{successMessage && (
				<p className="auth-form__success">
					{successMessage}
				</p>
			)}

			<button
				className="auth-form__submit auth-form__submit--register"
				type="submit"
				disabled={isSubmitting}
			>
				{isSubmitting ? "Регистрируем..." : "Зарегистрироваться"}
			</button>

			<p className="auth-form__footer auth-form__footer--register">
				Уже есть аккаунт?{" "}
				<Link to="/login" className="auth-form__footer-link">
					Войти
				</Link>
			</p>
		</form>
	);
}

export { RegisterForm };
