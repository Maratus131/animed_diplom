import './new.css'
import { AdminPageMock } from './pages/admin-page'
import { AuthPageMock } from './pages/auth-page'
import { BookingPageMock } from './pages/booking-page'
import { BotPageMock } from './pages/bot-page'
import { PetsPageMock } from './pages/pets-page'
import { ServicesPageMock } from './pages/services-page'
import { VisitCardPageMock } from './pages/visit-card-page'

function NewApp() {
	return (
		<div className="new-app">
			<header className="new-app__header">
				<div className="new-app__brand">
					<img src="/img/logo.png" alt="Animed logo" className="new-app__logo" />
					<div>
						<p className="new-app__title">Animed</p>
						<p className="new-app__subtitle">UI mock pages based on diploma requirements</p>
					</div>
				</div>
				<nav className="new-app__nav" aria-label="Mock sections">
					<a href="#auth">Auth</a>
					<a href="#pets">Pets</a>
					<a href="#booking">Booking</a>
					<a href="#bot">AI Bot</a>
					<a href="#visit">Visit Card</a>
					<a href="#admin">Admin</a>
					<a href="#services">Services</a>
				</nav>
			</header>

			<main className="new-app__content">
				<AuthPageMock />
				<PetsPageMock />
				<BookingPageMock />
				<BotPageMock />
				<VisitCardPageMock />
				<AdminPageMock />
				<ServicesPageMock />
			</main>
		</div>
	)
}

export default NewApp
