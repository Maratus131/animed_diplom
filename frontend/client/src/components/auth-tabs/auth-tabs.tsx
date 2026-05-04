import { Link } from 'react-router-dom'
import './auth-tabs.css'

type AuthTabsProps = {
	mode: 'login' | 'register'
}

function AuthTabs({ mode }: AuthTabsProps) {
	return (
		<div className="auth-tabs" role="tablist" aria-label="Переключение формы авторизации">
			<span
				className={`auth-tabs__indicator auth-tabs__indicator--${mode}`}
				aria-hidden="true"
			/>
			<Link
				to="/login"
				className={mode === 'login' ? 'auth-tabs__tab is-active' : 'auth-tabs__tab'}
				aria-current={mode === 'login' ? 'page' : undefined}
			>
				Логин
			</Link>
			<Link
				to="/register"
				className={mode === 'register' ? 'auth-tabs__tab is-active' : 'auth-tabs__tab'}
				aria-current={mode === 'register' ? 'page' : undefined}
			>
				Регистрация
			</Link>
		</div>
	)
}

export { AuthTabs }

