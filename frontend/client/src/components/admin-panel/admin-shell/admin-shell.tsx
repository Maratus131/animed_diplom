import type { PropsWithChildren } from 'react'
import AppFooter from '../../app-footer/app-footer'
import AppHeader from '../../app-header/app-header'
import './admin-shell.css'

type AdminShellProps = PropsWithChildren<{
  title: string
  subtitle?: string
}>

function AdminShell({ title, subtitle, children }: AdminShellProps) {
  return (
    <div className="page admin-page">
      <div className="page__container admin-page__container">
        <AppHeader />

        <main className="admin-page__main">
          <div className="admin-page__hero">
            <div>
              <h1 className="admin-page__title">{title}</h1>
              {subtitle ? <p className="admin-page__subtitle">{subtitle}</p> : null}
            </div>
          </div>
          {children}
        </main>

        <AppFooter />
      </div>
    </div>
  )
}

export default AdminShell
