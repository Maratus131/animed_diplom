import { Link, NavLink } from 'react-router-dom'
import { AppRoute, AuthorizationStatus } from '../../const'
import { useAppDispatch, useAppSelector } from '../../hooks'
import { logoutAction } from '../../store/api-action'
import './app-header.css'

function GuestNavigation() {
	return (
		<>
			<nav className="header__nav" aria-label="Основная навигация">
				<NavLink className={({ isActive }) => `header__nav-link${isActive ? ' header__nav-link--active' : ''}`} to="/">
					О клинике
				</NavLink>
				<NavLink className={({ isActive }) => `header__nav-link${isActive ? ' header__nav-link--active' : ''}`} to="/services">
					Услуги
				</NavLink>
			</nav>

			<div className="header__phone">
				<svg viewBox="0 0 24 24" fill="none" aria-hidden="true">
					<path
						d="M22 16.92v3a2 2 0 0 1-2.18 2A19.86 19.86 0 0 1 3 5.18 2 2 0 0 1 5.11 3h3a2 2 0 0 1 2 1.72c.12.86.31 1.7.57 2.5a2 2 0 0 1-.45 2.11L9.09 10.91a16 16 0 0 0 4 4l1.58-1.14a2 2 0 0 1 2.11-.45c.8.26 1.64.45 2.5.57A2 2 0 0 1 22 16.92Z"
						stroke="currentColor"
						strokeWidth="2"
						strokeLinecap="round"
						strokeLinejoin="round"
					/>
				</svg>
				<span>+7 (900) 123 45-67</span>
			</div>

			<div className="header__actions">
				<a href="#contact" className="header__appointment-button">
					Записаться на прием
				</a>
				<NavLink className="header__session-link" to={AppRoute.Login}>
					Войти
				</NavLink>
			</div>
		</>
	)
}

function AuthorizedNavigation() {
	const dispatch = useAppDispatch()

	const handleLogout = () => {
		dispatch(logoutAction())
	}

	return (
		<>
			<nav className="header__nav" aria-label="Основная навигация">
				<NavLink className={({ isActive }) => `header__nav-link${isActive ? ' header__nav-link--active' : ''}`} to={AppRoute.Main}>
					О клинике
				</NavLink>
				<NavLink className={({ isActive }) => `header__nav-link${isActive ? ' header__nav-link--active' : ''}`} to="/services">
					Услуги
				</NavLink>
				<NavLink className={({ isActive }) => `header__nav-link${isActive ? ' header__nav-link--active' : ''}`} to={AppRoute.Pets}>
					Питомцы
				</NavLink>
				<NavLink className={({ isActive }) => `header__nav-link${isActive ? ' header__nav-link--active' : ''}`} to={AppRoute.Profile}>
					Профиль
				</NavLink>
			</nav>


			<div className="header__actions">
				<Link className="header__appointment-button" to="/appointments">
					Записаться на прием
				</Link>

				{/* <NavLink className="header__profile-button" to={AppRoute.Profile} aria-label="Профиль пользователя">
					<span className="header__profile-icon">
						<svg viewBox="0 0 24 24" fill="none" aria-hidden="true">
							<path
								d="M12 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8Z"
								stroke="currentColor"
								strokeWidth="2"
								strokeLinecap="round"
								strokeLinejoin="round"
							/>
							<path
								d="M5 20a7 7 0 0 1 14 0"
								stroke="currentColor"
								strokeWidth="2"
								strokeLinecap="round"
								strokeLinejoin="round"
							/>
						</svg>
					</span>
				</NavLink> */}

				<button className="header__logout-button" type="button" onClick={handleLogout}>
					Выйти
				</button>
			</div>
		</>
	)
}

function AppHeader() {
	const authorizationStatus = useAppSelector((state) => state.authorizationStatus)
	const isAuthorized = authorizationStatus === AuthorizationStatus.Auth

	return (
		<header className={`header ${isAuthorized ? 'header--authorized' : 'header--guest'}`}>
			<div className="header__inner">
				<Link className="header__brand" to={AppRoute.Main} aria-label="Animed">
					<img
						className="header__brand-image"
						src="/img/logo.svg"
						alt="Animed"
						width="70"
						height="70"
					/>
					<span className="header__brand-title">Animed</span>
				</Link>

				{isAuthorized ? (
					<AuthorizedNavigation />
				) : (
					<div className="header__content">
						<GuestNavigation />
					</div>
				)}
			</div>
		</header>
	)
}

export default AppHeader
