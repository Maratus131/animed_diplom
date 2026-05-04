import { Link, NavLink, useLocation } from 'react-router-dom'
import { useState } from 'react'
import { APIRoute, AppRoute, AuthorizationStatus } from '../../const'
import { useAppDispatch, useAppSelector } from '../../hooks'
import { api } from '../../services/api'
import { logoutAction } from '../../store/api-actions'
import { getDoctorInfo } from '../../store/selectors'
import { getAuthorizedHomeRoute, isAdminUser, isDoctorUser } from '../../utils/routing'
import { useTheme } from '../../theme/theme-context'
import GuestAppointmentRequestModal, {
	GuestAppointmentRequestPayload,
} from '../guest-appointment-request-modal/guest-appointment-request-modal'
import './app-header.css'

type NavigationItem = {
	label: string
	to: string
	end?: boolean
}

function ThemeToggleButton() {
	const { theme, toggleTheme } = useTheme()
	const isDarkTheme = theme === 'dark'
	const lightLabel = '\u041f\u0435\u0440\u0435\u043a\u043b\u044e\u0447\u0438\u0442\u044c \u043d\u0430 \u0441\u0432\u0435\u0442\u043b\u0443\u044e \u0442\u0435\u043c\u0443'
	const darkLabel = '\u041f\u0435\u0440\u0435\u043a\u043b\u044e\u0447\u0438\u0442\u044c \u043d\u0430 \u0442\u0435\u043c\u043d\u0443\u044e \u0442\u0435\u043c\u0443'
	const label = isDarkTheme ? lightLabel : darkLabel

	return (
		<button className="header__theme-toggle" type="button" onClick={toggleTheme} aria-label={label} title={label}>
			{isDarkTheme ? (
				<svg viewBox="0 0 24 24" fill="none" aria-hidden="true">
					<circle cx="12" cy="12" r="4.5" stroke="currentColor" strokeWidth="1.8" />
					<path d="M12 2.5v2.2M12 19.3v2.2M2.5 12h2.2M19.3 12h2.2M5.2 5.2l1.6 1.6M17.2 17.2l1.6 1.6M18.8 5.2l-1.6 1.6M6.8 17.2l-1.6 1.6" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
				</svg>
			) : (
				<svg viewBox="0 0 24 24" fill="none" aria-hidden="true">
					<path d="M21 14.8A8.5 8.5 0 1 1 9.2 3a7.2 7.2 0 1 0 11.8 11.8Z" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
				</svg>
			)}
		</button>
	)
}

function HeaderNav({ items, ariaLabel = '\u041e\u0441\u043d\u043e\u0432\u043d\u0430\u044f \u043d\u0430\u0432\u0438\u0433\u0430\u0446\u0438\u044f' }: { items: NavigationItem[]; ariaLabel?: string }) {
	const location = useLocation()

	return (
		<nav className="header__nav" aria-label={ariaLabel}>
			{items.map(({ label, to, end }) => {
				const [pathname, hash = ''] = to.split('#')
				const itemHash = hash ? `#${hash}` : ''
				const isActive = itemHash
					? location.pathname === pathname && location.hash === itemHash
					: end
						? location.pathname === pathname
						: location.pathname === pathname || location.pathname.startsWith(`${pathname}/`)

				return (
					<Link
						key={`${to}-${label}`}
						className={`header__nav-link${isActive ? ' header__nav-link--active' : ''}`}
						to={to}
					>
						{label}
					</Link>
				)
			})}
		</nav>
	)
}

function GuestNavigation() {
	const [isRequestModalOpen, setIsRequestModalOpen] = useState(false)

	const handleGuestRequestSubmit = async (payload: GuestAppointmentRequestPayload) => {
		await api.post(APIRoute.GuestAppointmentRequests, {
			full_name: payload.fullName,
			phone_number: payload.phoneNumber,
		})
	}

	return (
		<>
			<HeaderNav
				items={[
					{ label: '\u041e \u043a\u043b\u0438\u043d\u0438\u043a\u0435', to: AppRoute.Main, end: true },
					{ label: '\u0423\u0441\u043b\u0443\u0433\u0438', to: AppRoute.Services },
				]}
			/>

			<div className="header__actions">
				<button
					className="header__appointment-button"
					type="button"
					onClick={() => setIsRequestModalOpen(true)}
				>
					{'\u0417\u0430\u043f\u0438\u0441\u0430\u0442\u044c\u0441\u044f \u043d\u0430 \u043f\u0440\u0438\u0435\u043c'}
				</button>
				<ThemeToggleButton />
				<NavLink className="header__session-link" to={AppRoute.Login}>
					{'\u0412\u043e\u0439\u0442\u0438'}
				</NavLink>
			</div>

			<GuestAppointmentRequestModal
				open={isRequestModalOpen}
				onOpenChange={setIsRequestModalOpen}
				onSubmit={handleGuestRequestSubmit}
			/>
		</>
	)
}

function getRoleLabel(roles: string[] = []) {
	if (roles.includes('Admin')) {
		return '\u0410\u0434\u043c\u0438\u043d\u0438\u0441\u0442\u0440\u0430\u0442\u043e\u0440'
	}

	if (roles.includes('Doctor')) {
		return '\u0412\u0440\u0430\u0447'
	}

	return '\u041a\u043b\u0438\u0435\u043d\u0442'
}

function AccountMenu({
	roleLabel,
	firstName,
	userId,
	onLogout,
}: {
	roleLabel: string
	firstName?: string | null
	userId?: string
	onLogout: () => void
}) {
	const accountTag = userId ? `ID: ${userId.slice(0, 8)}` : '\u0410\u043a\u043a\u0430\u0443\u043d\u0442'
	const normalizedName = (firstName ?? '').trim()
	const avatarLetter = (normalizedName.charAt(0) || roleLabel.charAt(0) || 'A').toUpperCase()

	return (
		<details className="header__account">
			<summary className="header__account-summary">
				<span className="header__account-avatar" aria-hidden="true">{avatarLetter}</span>
				<span className="header__account-meta">
					<strong>{firstName}</strong>
					<small>{accountTag}</small>
				</span>
				<span className="header__account-chevron" aria-hidden="true">
					<svg viewBox="0 0 24 24" fill="none">
						<path d="M7 10l5 5 5-5" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
					</svg>
				</span>
			</summary>

			<div className="header__account-dropdown">
				<NavLink to={AppRoute.Profile} className="header__account-item">
					{'\u041f\u0440\u043e\u0444\u0438\u043b\u044c'}
				</NavLink>
				<button className="header__account-item" type="button" onClick={onLogout}>
					{'\u0412\u044b\u0439\u0442\u0438'}
				</button>
			</div>
		</details>
	)
}

function AuthorizedNavigation() {
	const dispatch = useAppDispatch()
	const user = useAppSelector((state) => state.userData)
	const clientInfo = useAppSelector((state) => state.clientInfo)
	const doctorInfo = useAppSelector(getDoctorInfo)
	const isAdmin = isAdminUser(user)
	const isDoctor = isDoctorUser(user)

	const handleLogout = () => {
		dispatch(logoutAction())
	}

	const navigationItems = isAdmin
		? []
		: isDoctor
			? [
				{ label: '\u041f\u0440\u0438\u0435\u043c\u044b', to: `${AppRoute.Profile}#appointments` },
				{ label: '\u041f\u0440\u043e\u0444\u0438\u043b\u044c', to: AppRoute.Profile, end: true },
				{ label: '\u0411\u043b\u043e\u0433', to: `${AppRoute.Profile}#blog` },
			]
			: [
				{ label: '\u0423\u0441\u043b\u0443\u0433\u0438', to: AppRoute.Services },
				{ label: '\u041f\u0438\u0442\u043e\u043c\u0446\u044b', to: AppRoute.Pets },
				{ label: '\u041f\u0440\u043e\u0444\u0438\u043b\u044c', to: AppRoute.Profile },
			]

	const accountFirstName = isDoctor ? doctorInfo?.first_name : clientInfo?.first_name

	return (
		<>
			<HeaderNav items={navigationItems} />

			<div className="header__actions">
				{!isAdmin && !isDoctor && (
					<Link className="header__appointment-button" to={AppRoute.Appointments}>
						{'\u0417\u0430\u043f\u0438\u0441\u0430\u0442\u044c\u0441\u044f \u043d\u0430 \u043f\u0440\u0438\u0435\u043c'}
					</Link>
				)}

				<ThemeToggleButton />

				<AccountMenu
					roleLabel={getRoleLabel(user?.roles)}
					firstName={accountFirstName}
					userId={user?.user_id}
					onLogout={handleLogout}
				/>
			</div>
		</>
	)
}

function AppHeader() {
	const authorizationStatus = useAppSelector((state) => state.authorizationStatus)
	const user = useAppSelector((state) => state.userData)
	const isAuthorized = authorizationStatus === AuthorizationStatus.Auth
	const brandLink = isAuthorized ? getAuthorizedHomeRoute(user) : AppRoute.Main

	return (
		<header className={`header ${isAuthorized ? 'header--authorized' : 'header--guest'}`}>
			<div className="header__inner">
				<Link className="header__brand" to={brandLink} aria-label="Animed">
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
