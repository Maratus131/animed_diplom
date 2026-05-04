import { AppointmentDto } from '../../../types/appointment'
import './profile-doctor-appointments.css'

type ProfileDoctorAppointmentsProps = {
	doctorId: string | null
	isLoading: boolean
	appointments: AppointmentDto[]
}

function formatTime(value: string): string {
	return new Date(value).toLocaleTimeString('ru-RU', {
		hour: '2-digit',
		minute: '2-digit',
	})
}

function ProfileDoctorAppointments({
	doctorId,
	isLoading,
	appointments,
}: ProfileDoctorAppointmentsProps) {
	return (
		<section
			className="profile-doctor-appointments profile-page__anchor-section"
			id="appointments"
			aria-label="Запланированные приемы"
		>
			<h2 className="profile-doctor-appointments__title">Запланированные приемы</h2>

			{!doctorId ? (
				<p className="profile-doctor-appointments__text">Нет привязки к аккаунту врача.</p>
			) : isLoading ? (
				<p className="profile-doctor-appointments__text">Загрузка...</p>
			) : appointments.length === 0 ? (
				<p className="profile-doctor-appointments__text">Нет запланированных приемов.</p>
			) : (
				<ul className="profile-doctor-appointments__list">
					{appointments.map((appointment) => (
						<li key={appointment.id} className="profile-doctor-appointments__item">
							<span className="profile-doctor-appointments__time">{formatTime(appointment.datetime)}</span>
							{appointment.service_name && (
								<span className="profile-doctor-appointments__service">
									{appointment.service_name}
									{appointment.duration_minutes && (
										<span> ({appointment.duration_minutes} мин)</span>
									)}
								</span>
							)}
							{appointment.walk_in ? (
								<span className="profile-doctor-appointments__service">
									Экстренный
								</span>
							) : null}
						</li>
					))}
				</ul>
			)}
		</section>
	)
}

export default ProfileDoctorAppointments

