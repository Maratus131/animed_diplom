import { Link } from 'react-router-dom'
import './app-header.css'

function AppHeader() {
	return (
		<header className="header" id="about">
			<Link to="/" className="header__brand" aria-label="Animed">
				<img src="/img/logo.svg" alt="Логотип Animed" className="header__logo" />
				<span className="header__title">Animed</span>
			</Link>

			<div className="header__right">
				<nav className="header__nav" aria-label="Основная навигация">
					<ul className="header__nav-list">
						<li>
							<a href="/#about" className="header__nav-link">
								О клинике
							</a>
						</li>
						<li>
							<a href="/#services" className="header__nav-link">
								Услуги
							</a>
						</li>
					</ul>
				</nav>

				<div className="header__actions">
					<a href="tel:+79001234567" className="header__phone" aria-label="Телефон для связи">
						<svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
							<path d="M13.832 16.568a1 1 0 0 0 1.213-.303l.355-.465A2 2 0 0 1 17 15h3a2 2 0 0 1 2 2v3a2 2 0 0 1-2 2A18 18 0 0 1 2 4a2 2 0 0 1 2-2h3a2 2 0 0 1 2 2v3a2 2 0 0 1-.8 1.6l-.468.351a1 1 0 0 0-.292 1.233 14 14 0 0 0 6.392 6.384" />
						</svg>
						<span>+7 (900) 123 45-67</span>
					</a>
					<a href="/#contact" className="primary-button header__primary-button">
						Записаться на прием
					</a>
					<Link to="/login" className="primary-button login">
						Войти
					</Link>
				</div>
			</div>
		</header>
	)
}

export default AppHeader
