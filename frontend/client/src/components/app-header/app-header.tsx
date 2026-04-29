import { Link, NavLink, useLocation } from 'react-router-dom'
import { AppRoute, AuthorizationStatus } from '../../const'
import { useAppDispatch, useAppSelector } from '../../hooks'
import { logoutAction } from '../../store/api-actions'
import { getDoctorInfo } from '../../store/selectors'
import { getAuthorizedHomeRoute, isAdminUser, isDoctorUser } from '../../utils/routing'
import { useTheme } from '../../theme/theme-context'
import './app-header.css'

type NavigationItem = {
  label: string
  to: string
  end?: boolean
}

function ThemeToggleButton() {
  const { theme, toggleTheme } = useTheme()
  const isDarkTheme = theme === 'dark'
  const label = isDarkTheme ? 'Переключить на светлую тему' : 'Переключить на темную тему'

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

function HeaderNav({ items, ariaLabel = 'Основная навигация' }: { items: NavigationItem[]; ariaLabel?: string }) {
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
  return (
    <>
      <HeaderNav
        items={[
          { label: 'О клинике', to: AppRoute.Main, end: true },
          { label: 'Услуги', to: '/services' },
        ]}
      />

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
        <ThemeToggleButton />
        <NavLink className="header__session-link" to={AppRoute.Login}>
          Войти
        </NavLink>
      </div>
    </>
  )
}

function getRoleLabel(roles: string[] = []) {
  if (roles.includes('Admin')) {
    return 'Администратор'
  }

  if (roles.includes('Doctor')) {
    return 'Врач'
  }

  return 'Клиент'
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
  const accountTag = userId ? `ID: ${userId.slice(0, 8)}` : 'Аккаунт'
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
          Профиль
        </NavLink>
        <button className="header__account-item" type="button" onClick={onLogout}>
          Выйти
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
    ? [
      { label: 'Услуги', to: AppRoute.AdminServices },
      { label: 'Врачи', to: AppRoute.AdminDoctors },
      { label: 'Клиенты', to: AppRoute.AdminClients },
      { label: 'Приемы', to: AppRoute.AdminAppointments },
    ]
    : isDoctor
      ? [
        { label: 'Приемы', to: `${AppRoute.Profile}#appointments` },
        { label: 'Профиль', to: AppRoute.Profile, end: true },
        { label: 'Блог', to: `${AppRoute.Profile}#blog` },
      ]
      : [
        { label: 'Услуги', to: '/services' },
        { label: 'Питомцы', to: AppRoute.Pets },
        { label: 'Профиль', to: AppRoute.Profile },
      ]

  const accountFirstName = isDoctor ? doctorInfo?.first_name : clientInfo?.first_name

  return (
    <>
      <HeaderNav items={navigationItems} />

      <div className="header__actions">
        {!isAdmin && !isDoctor && (
          <Link className="header__appointment-button" to={AppRoute.Appointments}>
            Записаться на прием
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
