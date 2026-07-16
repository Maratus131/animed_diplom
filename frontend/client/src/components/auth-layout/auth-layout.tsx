import type { ReactNode } from 'react'
import AppHeader from '../app-header/app-header'
import { AuthTabs } from '../auth-tabs/auth-tabs'
import './auth-layout.css'

type AuthLayoutProps = {
	mode: 'login' | 'register'
	children: ReactNode
}

function AuthLayout({ mode, children }: AuthLayoutProps) {
	return (
		<div className="page auth-shell">
			<div className="page__container auth-shell__container">
				<AppHeader />
				<main className="auth-page">
					<section className={`auth-card auth-card--${mode}`}>
						<AuthTabs mode={mode} />
						<div key={mode} className="auth-card__content auth-card__content--animated">
							{children}
						</div>
					</section>
				</main>
			</div>
		</div>
	)
}

export { AuthLayout }
