import { AppointmentDto } from '../../../types/appointment'
import './profile-client-appointments.css'

type ClientAppointmentGroup = {
	pet_id: string
	pet_name: string
	items: AppointmentDto[]
}

type ProfileClientAppointmentsProps = {
	clientId?: string
	isLoading: boolean
	groups: ClientAppointmentGroup[]
	cancellingAppointmentId?: string | null
	onCancelAppointment?: (appointmentId: string) => void
}

function formatDateTime(value: string): string {
	return new Date(value).toLocaleString('ru-RU', {
		day: '2-digit',
		month: '2-digit',
		year: 'numeric',
		hour: '2-digit',
		minute: '2-digit',
	})
}

function ProfileClientAppointments({
	clientId,
	isLoading,
	groups,
	cancellingAppointmentId,
	onCancelAppointment,
}: ProfileClientAppointmentsProps) {
	return (
		<section
			className="profile-client-appointments profile-page__anchor-section"
			id="appointments"
			aria-label="Запланированные приемы"
		>
			<h2 className="profile-client-appointments__title">Запланированные приемы питомцев</h2>

			{!clientId ? (
				<p className="profile-client-appointments__text">Нет привязки к аккаунту клиента.</p>
			) : isLoading ? (
				<p className="profile-client-appointments__text">Загрузка...</p>
			) : groups.length === 0 ? (
				<p className="profile-client-appointments__text">Нет запланированных приемов.</p>
			) : (
				<div className="profile-client-appointments__groups">
					{groups.map((group) => (
						<div key={group.pet_id} className="profile-client-appointments__group">
							<h3 className="profile-client-appointments__pet-title">{group.pet_name}</h3>

							<ul className="profile-client-appointments__list">
								{group.items.map((appointment) => (
									<li key={appointment.id} className="profile-client-appointments__item">
										<div className="profile-client-appointments__item-head">
											<div className="profile-client-appointments__item-main">
												<span className="profile-client-appointments__datetime">
													{formatDateTime(appointment.datetime)}
												</span>
												<span className="profile-client-appointments__doctor">
													Врач: {appointment.doctor_last_name} {appointment.doctor_first_name}
												</span>
												{appointment.service_name && (
													<span className="profile-client-appointments__service">
														Услуга: {appointment.service_name}
														{appointment.duration_minutes != null && (
															<span> ({appointment.duration_minutes} мин)</span>
														)}
													</span>
												)}
												{appointment.walk_in ? (
													<span className="profile-client-appointments__service">
														Экстренный
													</span>
												) : null}
											</div>
											{onCancelAppointment ? (
												<button
													className="profile-client-appointments__cancel"
													type="button"
													onClick={() => onCancelAppointment(appointment.id)}
													disabled={cancellingAppointmentId === appointment.id}
												>
													{cancellingAppointmentId === appointment.id ? 'Отмена...' : 'Отменить'}
												</button>
											) : null}
										</div>
										{appointment.visit_reason ? (
											<div className="profile-client-appointments__reason">{appointment.visit_reason}</div>
										) : null}
									</li>
								))}
							</ul>
						</div>
					))}
				</div>
			)}
		</section>
	)
}

export default ProfileClientAppointments

