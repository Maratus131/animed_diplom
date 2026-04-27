import { AppointmentDto } from '../../../types/appointment'
import './profile-doctor-appointments.css'

type ProfileDoctorAppointmentsProps = {
	doctorId: string | null
	isLoading: boolean
	appointments: AppointmentDto[]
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
							<div className="profile-doctor-appointments__item-main">
								<strong className="profile-doctor-appointments__pet">{appointment.pet_name}</strong>
								<span className="profile-doctor-appointments__datetime">
									{formatDateTime(appointment.datetime)}
								</span>
							</div>
							{appointment.visit_reason ? (
								<div className="profile-doctor-appointments__reason">{appointment.visit_reason}</div>
							) : null}
						</li>
					))}
				</ul>
			)}
		</section>
	)
}

export default ProfileDoctorAppointments
