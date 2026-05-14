import { useState } from 'react'
import AppFooter from '../../components/app-footer/app-footer'
import AppHeader from '../../components/app-header/app-header'
import ChatBotWidget from '../../components/chat-bot-widget/chat-bot-widget'
import GuestAppointmentRequestModal, { GuestAppointmentRequestPayload } from '../../components/guest-appointment-request-modal/guest-appointment-request-modal'
import FeaturesSection from '../../components/sections/features-section'
import HeroSection from '../../components/sections/hero-section'
import ServicesSection from '../../components/sections/services-section'
import { useAppDispatch } from '../../hooks'
import { createGuestAppointmentRequestAction } from '../../store/api-actions/guest-appointment-requests'

function MainPage() {
	const dispatch = useAppDispatch()
	const [isRequestModalOpen, setIsRequestModalOpen] = useState(false)

	const handleGuestRequestSubmit = async (payload: GuestAppointmentRequestPayload) => {
		await dispatch(createGuestAppointmentRequestAction({
			full_name: payload.fullName,
			phone_number: payload.phoneNumber,
		}))
	}

	return (
		<div className="page">
			<div className="page__container">
				<AppHeader />
				<main>
					<HeroSection onRequestAppointment={() => setIsRequestModalOpen(true)} />
					<section className="additional_sections" aria-label="Дополнительные секции">
						<FeaturesSection />
						<ServicesSection />
					</section>
				</main>
				<AppFooter />
			</div>

			<ChatBotWidget />

			<GuestAppointmentRequestModal
				open={isRequestModalOpen}
				onOpenChange={setIsRequestModalOpen}
				onSubmit={handleGuestRequestSubmit}
			/>
		</div>
	)
}

export default MainPage
