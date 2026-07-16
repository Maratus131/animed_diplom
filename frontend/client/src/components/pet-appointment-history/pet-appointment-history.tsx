import { Pagination } from 'antd'
import { useEffect, useMemo, useState } from 'react'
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
	if (normalizedStatus === 'NO_SHOW') {
		return 'Пациент не явился'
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
	if (normalizedStatus === 'CANCELLED' || normalizedStatus === 'NO_SHOW') {
		return 'pet-appointment-history__status pet-appointment-history__status--cancelled'
	}
	return 'pet-appointment-history__status pet-appointment-history__status--planned'
}

function PetAppointmentHistory({ history, isLoading }: PetAppointmentHistoryProps) {
	const [isOpen, setIsOpen] = useState(false)
	const [currentPage, setCurrentPage] = useState(1)
	const itemsPerPage = 4
	const sortedHistory = useMemo(
		() => [...history].sort((left, right) => new Date(right.datetime).getTime() - new Date(left.datetime).getTime()),
		[history],
	)
	const totalHistory = sortedHistory.length
	const totalPages = Math.ceil(totalHistory / itemsPerPage)
	const lastItemIndex = currentPage * itemsPerPage
	const firstItemIndex = lastItemIndex - itemsPerPage
	const currentHistory = sortedHistory.slice(firstItemIndex, lastItemIndex)

	useEffect(() => {
		setCurrentPage(1)
	}, [history])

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
				) : sortedHistory.length === 0 ? (
					<p className="pet-appointment-history__empty">Записей пока нет.</p>
				) : (
					<>
						<div className="pet-appointment-history__list">
							{currentHistory.map((item) => (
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

						{totalPages > 1 ? (
							<div className="pet-appointment-history__pagination">
								<Pagination
									current={currentPage}
									total={totalHistory}
									pageSize={itemsPerPage}
									onChange={setCurrentPage}
									showSizeChanger={false}
								/>
							</div>
						) : null}
					</>
				)
			) : null}
		</section>
	)
}

export default PetAppointmentHistory
