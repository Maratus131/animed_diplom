import { Link } from "react-router-dom"
import "./hero-section.css"

function HeroSection({ onRequestAppointment }: { onRequestAppointment: () => void }) {
	return (
		<section className="hero" aria-labelledby="hero-title">
			<div className="hero__content">
				<div>
					<h1 className="hero__title" id="hero-title">
						Добро пожаловать в <span className="hero__title-accent">Animed</span>
					</h1>
					<p className="hero__subtitle">
						забота о питомцах
						<span className="hero__subtitle-line-break">на новом уровне</span>
					</p>
					<p className="hero__description">
						Записывайтесь на прием и консультируйтесь с ветеринаром
						с этим поможет наш чат-бот					</p>
				</div>

				<div className="hero__actions">
					<button
						type="button"
						className="hero__button-primary"
						onClick={onRequestAppointment}
					>
						Записаться на прием
					</button>
					<Link to="/login" className="hero__button-secondary">
						Войти
					</Link>
				</div>
			</div>

			<figure className="hero__image-wrapper">
				<img src="/img/greet_photo.png" alt="Добро пожаловать в Animed" className="hero__image" />
			</figure>
		</section>
	)
}

export default HeroSection

