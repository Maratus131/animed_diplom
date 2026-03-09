import AppFooter from '../../components/app-footer/app-footer'
import AppHeader from '../../components/app-header/app-header'
import FeaturesSection from '../../components/sections/features-section'
import HeroSection from '../../components/sections/hero-section'
import ServicesSection from '../../components/sections/services-section'

function MainPage() {
	return (
		<div className="page">
			<div className="page__container">
				<AppHeader />
				<main>
					<HeroSection />
					<section className="additional_sections" aria-label="Информация о сервисе">
						<FeaturesSection />
						<ServicesSection />
					</section>
				</main>
				<AppFooter />
			</div>
		</div>
	)
}

export default MainPage
