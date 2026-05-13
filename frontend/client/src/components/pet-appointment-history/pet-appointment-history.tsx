import { useState } from 'react'
import type { PetAppointmentHistoryItemDto } from '../../types/pet-medical-card'
import { formatDateTimeLong } from '../../utils/date'
import './pet-appointment-history.css'

type PetAppointmentHistoryProps = {
	history: PetAppointmentHistoryItemDto[]
	isLoading?: boolean
}

function getStatusLabel(status: string) {
	const normalizedStatus = status.toUpperCase()
	if (normalizedStatus === 'COMPLETED') {
		return 'Завершена'
	}
	if (normalizedStatus === 'CANCELLED') {
		return 'Отменена'
	}
	if (normalizedStatus === 'CONFIRMED' || normalizedStatus === 'NEW') {
		return 'Запланирована'
	}
	return status
}

function getStatusClassName(status: string) {
	const normalizedStatus = status.toUpperCase()
	if (normalizedStatus === 'COMPLETED') {
		return 'pet-appointment-history__status pet-appointment-history__status--completed'
	}
	if (normalizedStatus === 'CANCELLED') {
		return 'pet-appointment-history__status pet-appointment-history__status--cancelled'
	}
	return 'pet-appointment-history__status pet-appointment-history__status--planned'
}

function PetAppointmentHistory({ history, isLoading }: PetAppointmentHistoryProps) {
	const [isOpen, setIsOpen] = useState(false)

	return (
		<section className="pet-appointment-history">
			<button
				type="button"
				className="pet-appointment-history__toggle"
				onClick={() => setIsOpen((previousState) => !previousState)}
				aria-expanded={isOpen}
			>
				<span>История записей</span>
				<span aria-hidden="true">{isOpen ? '−' : '+'}</span>
			</button>

			{isOpen ? (
				isLoading ? (
					<p className="pet-appointment-history__empty">Загрузка истории...</p>
				) : history.length === 0 ? (
					<p className="pet-appointment-history__empty">Записей пока нет.</p>
				) : (
					<div className="pet-appointment-history__list">
						{history.map((item) => (
							<article key={item.appointment_id} className="pet-appointment-history__item">
								<div>
									<p className="pet-appointment-history__date">{formatDateTimeLong(item.datetime)}</p>
									<p className="pet-appointment-history__meta">
										{item.doctor_name}
										{item.service_name ? ` · ${item.service_name}` : ''}
									</p>
								</div>
								<span className={getStatusClassName(item.status)}>
									{getStatusLabel(item.status)}
								</span>
							</article>
						))}
					</div>
				)
			) : null}
		</section>
	)
}

export default PetAppointmentHistory
