import { Pagination } from 'antd'
import { useEffect, useMemo, useState } from 'react'
import type { PetMedicalCardVisitDto, PetVaccinationDto } from '../../types/pet-medical-card'
import { formatDateTimeLong } from '../../utils/date'
import './pet-medical-card.css'

type PetMedicalCardProps = {
	visits: PetMedicalCardVisitDto[]
	vaccinations: PetVaccinationDto[]
	isLoading?: boolean
}

type MedicalTab = 'visits' | 'vaccinations'

function getVaccinationStatusLabel(status: PetVaccinationDto['status']) {
	if (status === 'ACTIVE') {
		return 'Актуальна'
	}

	if (status === 'EXPIRING_SOON') {
		return 'Скоро истекает'
	}

	return 'Истекла'
}

function getVaccinationStatusClassName(status: PetVaccinationDto['status']) {
	if (status === 'ACTIVE') {
		return 'pet-medical-card__badge pet-medical-card__badge--active'
	}

	if (status === 'EXPIRING_SOON') {
		return 'pet-medical-card__badge pet-medical-card__badge--warning'
	}

	return 'pet-medical-card__badge pet-medical-card__badge--danger'
}

function isVaccinationVisit(visit: PetMedicalCardVisitDto) {
	const serviceName = visit.service_name?.trim().toLowerCase()
	return Boolean(serviceName?.includes('вакцин') || serviceName?.includes('привив'))
}

function PetMedicalCard({ visits, vaccinations, isLoading }: PetMedicalCardProps) {
	const [activeTab, setActiveTab] = useState<MedicalTab>('visits')
	const [expandedVisitId, setExpandedVisitId] = useState<string | null>(null)
	const [currentPage, setCurrentPage] = useState(1)
	const itemsPerPage = 3

	const sortedVisits = useMemo(
		() => [...visits]
			.filter((visit) => !isVaccinationVisit(visit))
			.sort((left, right) => new Date(right.datetime).getTime() - new Date(left.datetime).getTime()),
		[visits],
	)

	const sortedVaccinations = useMemo(
		() => [...vaccinations].sort((left, right) => new Date(right.vaccination_date).getTime() - new Date(left.vaccination_date).getTime()),
		[vaccinations],
	)

	const activeItemsCount = activeTab === 'visits' ? sortedVisits.length : sortedVaccinations.length
	const totalPages = Math.ceil(activeItemsCount / itemsPerPage)
	const lastItemIndex = currentPage * itemsPerPage
	const firstItemIndex = lastItemIndex - itemsPerPage
	const currentVisits = sortedVisits.slice(firstItemIndex, lastItemIndex)
	const currentVaccinations = sortedVaccinations.slice(firstItemIndex, lastItemIndex)

	useEffect(() => {
		setCurrentPage(1)
		setExpandedVisitId(null)
	}, [activeTab, visits, vaccinations])

	return (
		<section className="pet-medical-card">
			<div className="pet-medical-card__header">
				<div>
					<h2 className="pet-medical-card__title">Медицинская карта</h2>
				</div>
				<div className="pet-medical-card__tabs" role="tablist" aria-label="Разделы медицинской карты">
					<button
						type="button"
						className={activeTab === 'visits' ? 'pet-medical-card__tab is-active' : 'pet-medical-card__tab'}
						onClick={() => setActiveTab('visits')}
					>
						Приёмы
					</button>
					<button
						type="button"
						className={activeTab === 'vaccinations' ? 'pet-medical-card__tab is-active' : 'pet-medical-card__tab'}
						onClick={() => setActiveTab('vaccinations')}
					>
						Прививки
					</button>
				</div>
			</div>

			{isLoading ? (
				<p className="pet-medical-card__empty">Загрузка медицинской карты...</p>
			) : activeTab === 'visits' ? (
				sortedVisits.length === 0 ? (
					<p className="pet-medical-card__empty">Завершённых приёмов пока нет.</p>
				) : (
					<div className="pet-medical-card__list">
						{currentVisits.map((visit) => {
							const isExpanded = expandedVisitId === visit.appointment_id

							return (
								<article key={visit.appointment_id} className="pet-medical-card__item">
									<button
										type="button"
										className="pet-medical-card__summary"
										onClick={() => setExpandedVisitId(isExpanded ? null : visit.appointment_id)}
										aria-expanded={isExpanded}
									>
										<div>
											<p className="pet-medical-card__item-title">{formatDateTimeLong(visit.datetime)}</p>
											<p className="pet-medical-card__meta">
												{visit.doctor_name} · {visit.service_name || 'Услуга не указана'}
											</p>
										</div>
										<span className="pet-medical-card__chevron" aria-hidden="true">
											{isExpanded ? '−' : '+'}
										</span>
									</button>

									{isExpanded ? (
										<div className="pet-medical-card__details">
											<p><strong>Специализация:</strong> {visit.specialization || 'Не указана'}</p>
											<p><strong>Причина обращения:</strong> {visit.visit_reason || 'Не указана'}</p>
											<p><strong>Жалобы:</strong> {visit.complaints || 'Не указаны'}</p>
											<p><strong>Результат осмотра:</strong> {visit.inspection_result || 'Не указан'}</p>
											<p><strong>Диагноз:</strong> {visit.diagnosis || 'Не указан'}</p>
											<p><strong>Рекомендации:</strong> {visit.recommendations || 'Не указаны'}</p>
											<p><strong>Лечение:</strong> {visit.treatment || 'Не назначено'}</p>
										</div>
									) : null}
								</article>
							)
						})}
					</div>
				)
			) : sortedVaccinations.length === 0 ? (
				<p className="pet-medical-card__empty">Прививок пока нет.</p>
			) : (
				<div className="pet-medical-card__list">
					{currentVaccinations.map((vaccination) => (
						<article key={vaccination.appointment_id} className="pet-medical-card__item">
							<div className="pet-medical-card__summary pet-medical-card__summary--static">
								<div>
									<p className="pet-medical-card__item-title">{vaccination.vaccine_name}</p>
									<p className="pet-medical-card__meta">
										{formatDateTimeLong(vaccination.vaccination_date)} · {vaccination.doctor_name}
									</p>
								</div>
								<span className={getVaccinationStatusClassName(vaccination.status)}>
									{getVaccinationStatusLabel(vaccination.status)}
								</span>
							</div>
							<div className="pet-medical-card__details">
								<p><strong>Дата проведения:</strong> {formatDateTimeLong(vaccination.vaccination_date)}</p>
								<p><strong>Срок действия:</strong> до {formatDateTimeLong(vaccination.valid_until)}</p>
								<p><strong>Врач:</strong> {vaccination.doctor_name}</p>
								<p><strong>Комментарий:</strong> {vaccination.comment || 'Нет комментария'}</p>
							</div>
						</article>
					))}
				</div>
			)}

			{!isLoading && totalPages > 1 ? (
				<div className="pet-medical-card__pagination">
					<Pagination
						current={currentPage}
						total={activeItemsCount}
						pageSize={itemsPerPage}
						onChange={setCurrentPage}
						showSizeChanger={false}
					/>
				</div>
			) : null}
		</section>
	)
}

export default PetMedicalCard
