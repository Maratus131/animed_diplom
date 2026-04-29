import { useState, type PropsWithChildren, type ReactElement } from 'react'
import { Link, NavLink } from 'react-router-dom'
import { AppRoute } from '../../../const'
import { useAppDispatch, useAppSelector } from '../../../hooks'
import { logoutAction } from '../../../store/api-actions'
import { getUserData } from '../../../store/selectors'
import { useTheme } from '../../../theme/theme-context'
import './admin-shell.css'

type AdminShellProps = PropsWithChildren<{
  title: string
  subtitle?: string
}>

type SidebarItem = {
  label: string
  to: string
  icon: ReactElement
  disabled?: boolean
}

function ThemeToggleButton() {
  const { theme, toggleTheme } = useTheme()
  const isDarkTheme = theme === 'dark'

  return (
    <button
      className="admin-topbar__icon-button"
      type="button"
      onClick={toggleTheme}
      aria-label={isDarkTheme ? 'Переключить на светлую тему' : 'Переключить на темную тему'}
      title={isDarkTheme ? 'Светлая тема' : 'Темная тема'}
    >
      {isDarkTheme ? (
        <svg viewBox="0 0 24 24" fill="none" aria-hidden="true">
          <circle cx="12" cy="12" r="4.5" stroke="currentColor" strokeWidth="1.7" />
          <path
            d="M12 2.8v2.1M12 19.1v2.1M2.8 12h2.1M19.1 12h2.1M5.3 5.3l1.5 1.5M17.2 17.2l1.5 1.5M18.7 5.3l-1.5 1.5M6.8 17.2l-1.5 1.5"
            stroke="currentColor"
            strokeWidth="1.7"
            strokeLinecap="round"
          />
        </svg>
      ) : (
        <svg viewBox="0 0 24 24" fill="none" aria-hidden="true">
          <path
            d="M20.2 14.3A8.2 8.2 0 1 1 9.7 3.8a7.1 7.1 0 0 0 10.5 10.5Z"
            stroke="currentColor"
            strokeWidth="1.7"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      )}
    </button>
  )
}

function SidebarIconOverview() {
  return (
    <svg viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <path d="M4 5h16v5H4zM4 14h7v5H4zM13 14h7v5h-7z" stroke="currentColor" strokeWidth="1.7" />
    </svg>
  )
}

function SidebarIconServices() {
  return (
    <svg viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <path d="M4 7h16M4 12h16M4 17h10" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" />
    </svg>
  )
}

function SidebarIconDoctor() {
  return (
    <svg viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <circle cx="12" cy="8" r="3" stroke="currentColor" strokeWidth="1.7" />
      <path d="M5 19.5c1.8-2.8 4.2-4.2 7-4.2s5.2 1.4 7 4.2" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" />
    </svg>
  )
}

function SidebarIconClients() {
  return (
    <svg viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <circle cx="8.5" cy="9" r="2.5" stroke="currentColor" strokeWidth="1.7" />
      <circle cx="15.5" cy="9" r="2.5" stroke="currentColor" strokeWidth="1.7" />
      <path d="M3.8 19c1.2-2.1 2.8-3.1 4.7-3.1S12 16.9 13.2 19M10.8 19c1.1-1.8 2.6-2.7 4.5-2.7s3.3.9 4.5 2.7" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" />
    </svg>
  )
}

function SidebarIconAppointments() {
  return (
    <svg viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <rect x="4" y="5" width="16" height="15" rx="3" stroke="currentColor" strokeWidth="1.7" />
      <path d="M8 3.5v3M16 3.5v3M4 10h16" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" />
    </svg>
  )
}

function SidebarIconPrice() {
  return (
    <svg viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <path d="M6 7.5h12M6 12h12M6 16.5h8" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" />
    </svg>
  )
}

function SidebarIconPayments() {
  return (
    <svg viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <rect x="3.8" y="6" width="16.4" height="12" rx="2.8" stroke="currentColor" strokeWidth="1.7" />
      <path d="M3.8 10h16.4" stroke="currentColor" strokeWidth="1.7" />
    </svg>
  )
}

function SidebarIconSettings() {
  return (
    <svg viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <path d="M10 4h10M4 4h2M8 4a2 2 0 1 0 4 0M14 12h6M4 12h8M10 12a2 2 0 1 0 4 0M8 20h12M4 20h2M6 20a2 2 0 1 0 4 0" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" />
    </svg>
  )
}

function SidebarIconUsers() {
  return (
    <svg viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <circle cx="9" cy="8.4" r="2.4" stroke="currentColor" strokeWidth="1.7" />
      <path d="M4.5 18c1.1-2.1 2.7-3.2 4.5-3.2s3.4 1.1 4.5 3.2M16.2 10.8a2.2 2.2 0 1 0 0-4.4M18.8 18c-.8-1.6-1.9-2.5-3.4-2.8" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" />
    </svg>
  )
}

function SidebarLink({
  item,
  collapsed,
}: {
  item: SidebarItem
  collapsed: boolean
}) {
  if (item.disabled) {
    return (
      <span className="admin-sidebar__link admin-sidebar__link--disabled" aria-disabled="true">
        <span className="admin-sidebar__icon">{item.icon}</span>
        <span className="admin-sidebar__label">{item.label}</span>
      </span>
    )
  }

  return (
    <NavLink
      className={({ isActive }) => `admin-sidebar__link${isActive ? ' admin-sidebar__link--active' : ''}`}
      to={item.to}
      title={collapsed ? item.label : undefined}
    >
      <span className="admin-sidebar__icon">{item.icon}</span>
      <span className="admin-sidebar__label">{item.label}</span>
    </NavLink>
  )
}

function AdminShell({ title, subtitle, children }: AdminShellProps) {
  const dispatch = useAppDispatch()
  const user = useAppSelector(getUserData)
  const [isSidebarCollapsed, setIsSidebarCollapsed] = useState(false)

  // const overviewItem: SidebarItem = {
  //   label: 'Обзор',
  //   to: AppRoute.AdminAppointments,
  //   icon: <SidebarIconOverview />,
  // }

  const clinicItems: SidebarItem[] = [
    { label: 'Услуги', to: AppRoute.AdminServices, icon: <SidebarIconServices /> },
    { label: 'Врачи', to: AppRoute.AdminDoctors, icon: <SidebarIconDoctor /> },
    { label: 'Клиенты', to: AppRoute.AdminClients, icon: <SidebarIconClients /> },
    { label: 'Приемы', to: AppRoute.AdminAppointments, icon: <SidebarIconAppointments /> },
  ]

  // const financeItems: SidebarItem[] = [
  //   { label: 'Цены / Прайс', to: `${AppRoute.AdminServices}#prices`, icon: <SidebarIconPrice />, disabled: true },
  //   { label: 'Платежи', to: `${AppRoute.AdminServices}#payments`, icon: <SidebarIconPayments />, disabled: true },
  // ]

  const systemItems: SidebarItem[] = [
    { label: 'Настройки', to: `${AppRoute.AdminServices}#settings`, icon: <SidebarIconSettings />, disabled: true },
    // { label: 'Пользователи', to: `${AppRoute.AdminServices}#users`, icon: <SidebarIconUsers />, disabled: true },
  ]

  const handleLogout = () => {
    dispatch(logoutAction())
  }

  const userTag = user?.user_id ? `ID: ${user.user_id.slice(0, 8)}` : 'Администратор'

  return (
    <div className="admin-layout">
      <aside className={`admin-sidebar${isSidebarCollapsed ? ' admin-sidebar--collapsed' : ''}`}>
        <div className="admin-sidebar__brand-wrap">
          <Link className="admin-sidebar__brand" to={AppRoute.Admin}>
            <span className="admin-sidebar__brand-mark" aria-hidden="true">
              <svg viewBox="0 0 24 24" fill="none">
                <path d="M6.6 12.3c1.1-2.9 2.5-5.3 5.4-5.3 2.7 0 4.4 2.2 5.3 5.2.5 1.8-.3 3.8-2 4.5-2.2.9-4.3 1.3-6.7.6-2-.6-2.9-2.8-2-5Z" stroke="currentColor" strokeWidth="1.8" />
                <circle cx="9" cy="9.2" r="1" fill="currentColor" />
                <circle cx="15" cy="9.2" r="1" fill="currentColor" />
              </svg>
            </span>
            <span className="admin-sidebar__brand-text">Animed</span>
          </Link>
        </div>

        <nav className="admin-sidebar__menu" aria-label="Навигация администратора">
          {/* <section className="admin-sidebar__group">
            <h2 className="admin-sidebar__group-title">Обзор</h2>
            <SidebarLink item={overviewItem} collapsed={isSidebarCollapsed} />
          </section> */}

          <section className="admin-sidebar__group">
            <h2 className="admin-sidebar__group-title">Клиника</h2>
            {clinicItems.map((item) => (
              <SidebarLink key={item.label} item={item} collapsed={isSidebarCollapsed} />
            ))}
          </section>

          {/* <section className="admin-sidebar__group">
            <h2 className="admin-sidebar__group-title">Финансы</h2>
            {financeItems.map((item) => (
              <SidebarLink key={item.label} item={item} collapsed={isSidebarCollapsed} />
            ))}
          </section> */}

          <section className="admin-sidebar__group">
            <h2 className="admin-sidebar__group-title">Система</h2>
            {systemItems.map((item) => (
              <SidebarLink key={item.label} item={item} collapsed={isSidebarCollapsed} />
            ))}
          </section>
        </nav>

        <button
          className="admin-sidebar__collapse"
          type="button"
          onClick={() => setIsSidebarCollapsed((prev) => !prev)}
        >
          <span className="admin-sidebar__collapse-icon" aria-hidden="true">
            <svg viewBox="0 0 24 24" fill="none">
              <path d={isSidebarCollapsed ? 'M9 6l6 6-6 6' : 'M15 6l-6 6 6 6'} stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
          </span>
          <span>{isSidebarCollapsed ? 'Развернуть меню' : 'Свернуть меню'}</span>
        </button>
      </aside>

      <div className={`admin-workspace${isSidebarCollapsed ? ' admin-workspace--expanded' : ''}`}>
        <header className="admin-topbar">
          <div className="admin-topbar__breadcrumbs" aria-hidden="true">
            <span>Админ-панель</span>
            <span>/</span>
            <span>{title}</span>
          </div>

          <div className="admin-topbar__actions">
            <ThemeToggleButton />

            <details className="admin-topbar__profile">
              <summary className="admin-topbar__profile-summary">
                <span className="admin-topbar__avatar" aria-hidden="true">A</span>
                <span className="admin-topbar__profile-meta">
                  <strong>Администратор</strong>
                  <small>{userTag}</small>
                </span>
                <span className="admin-topbar__chevron" aria-hidden="true">
                  <svg viewBox="0 0 24 24" fill="none">
                    <path d="M7 10l5 5 5-5" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" />
                  </svg>
                </span>
              </summary>

              <div className="admin-topbar__dropdown">
                <NavLink to={AppRoute.Profile} className="admin-topbar__dropdown-item">
                  Профиль
                </NavLink>
                <button type="button" className="admin-topbar__dropdown-item" onClick={handleLogout}>
                  Выйти
                </button>
              </div>
            </details>
          </div>
        </header>

        <main className={`admin-page__main${subtitle ? '' : ' admin-page__main--no-subtitle'}`}>
          {subtitle ? (
            <header className="admin-page__hero">
              <h1 className="admin-page__title">{title}</h1>
              <p className="admin-page__subtitle">{subtitle}</p>
            </header>
          ) : (
            <h1 className="admin-page__title">{title}</h1>
          )}
          {children}
        </main>
      </div>
    </div>
  )
}

export default AdminShell
