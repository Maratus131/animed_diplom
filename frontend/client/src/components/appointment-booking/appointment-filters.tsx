import { DatePicker } from 'antd'
import dayjs from 'dayjs'
import { useMemo } from 'react'
import { DoctorDto } from '../../types/doctor'
import { PetDtoResponse } from '../../types/pet-info'
import { ServiceCatalogDto } from '../../types/service'
import './appointment-filters.css'

type AppointmentFiltersProps = {
	pets: PetDtoResponse[]
	services: ServiceCatalogDto[]
	doctors: DoctorDto[]
	selectedPetId: string | null
	selectedServiceId: number | null
	selectedDoctorId: string | null
	selectedDate: string
	availableSlotDates: string[]
	visitReason: string
	onPetChange: (value: string) => void
	onServiceChange: (value: number) => void
	onDoctorChange: (value: string) => void
	onDateChange: (value: string) => void
	onVisibleMonthChange: (month: string) => void
	onVisitReasonChange: (value: string) => void
}

function AppointmentFilters({
	pets,
	services,
	doctors,
	selectedPetId,
	selectedServiceId,
	selectedDoctorId,
	selectedDate,
	availableSlotDates,
	visitReason,
	onPetChange,
	onServiceChange,
	onDoctorChange,
	onDateChange,
	onVisibleMonthChange,
	onVisitReasonChange,
}: AppointmentFiltersProps) {
	const availableDatesSet = useMemo(() => new Set(availableSlotDates), [availableSlotDates])

	return (
		<section className="appointments-page__panel" aria-label="Параметры записи">
			<div className="appointments-page__panel-head">
				<h2 className="appointments-page__panel-title">Параметры записи</h2>
				<p className="appointments-page__panel-text">
					Сначала выберите услугу, затем врача и дату приёма, чтобы увидеть доступное время.
				</p>
			</div>

			<div className="appointments-page__form">
				<label className="appointments-page__form-field">
					<span>Питомец</span>
					<select
						className="app-field-select"
						value={selectedPetId ?? ''}
						onChange={(event) => onPetChange(event.target.value)}
					>
						<option value="" disabled>Выберите питомца</option>
						{pets.map((pet) => (
							<option key={pet.id} value={pet.id}>{pet.petName}</option>
						))}
					</select>
				</label>

				<label className="appointments-page__form-field">
					<span>Услуга</span>
					<select
						className="app-field-select"
						value={selectedServiceId?.toString() ?? ''}
						onChange={(event) => {
							const value = Number(event.target.value)
							if (!Number.isNaN(value)) {
								onServiceChange(value)
							}
						}}
					>
						<option value="" disabled>Выберите услугу</option>
						{services.map((service) => (
							<option key={service.id} value={service.id}>
								{service.name} · {service.price} ₽ · {service.duration_minutes} мин
							</option>
						))}
					</select>
				</label>

				<label className="appointments-page__form-field">
					<span>Врач</span>
					<select
						className="app-field-select"
						value={selectedDoctorId ?? ''}
						onChange={(event) => onDoctorChange(event.target.value)}
						disabled={!selectedServiceId}
					>
						<option value="" disabled>
							{selectedServiceId ? 'Выберите врача' : 'Сначала выберите услугу'}
						</option>
						{doctors.map((doctor) => (
							<option key={doctor.doctor_id} value={doctor.doctor_id}>
								{doctor.last_name} {doctor.first_name} • {doctor.specialization_name}
							</option>
						))}
					</select>
				</label>

				<label className="appointments-page__form-field">
					<span>Дата приёма</span>
					<DatePicker
						value={selectedDate ? dayjs(selectedDate, 'YYYY-MM-DD') : null}
						onChange={(date) => onDateChange(date ? date.format('YYYY-MM-DD') : '')}
						onPanelChange={(value) => onVisibleMonthChange(dayjs(value).format('YYYY-MM'))}
						format="DD.MM.YYYY"
						className="appointments-page__date-picker app-field-date"
						popupClassName="appointments-page__calendar-popup"
						allowClear={false}
						disabled={!selectedDoctorId}
						disabledDate={(current) => dayjs(current).isBefore(dayjs().startOf('day'))}
						cellRender={(current, info) => {
							if (info.type !== 'date') {
								return info.originNode
							}

							if (!availableDatesSet.has(dayjs(current).format('YYYY-MM-DD'))) {
								return info.originNode
							}

							return (
								<div className="appointments-page__calendar-cell">
									{info.originNode}
									<span className="appointments-page__calendar-dot" />
								</div>
							)
						}}
					/>
				</label>

				<label className="appointments-page__form-field">
					<span>Комментарий к визиту</span>
					<textarea
						className="app-field-textarea appointments-page__reason-input"
						value={visitReason}
						onChange={(event) => onVisitReasonChange(event.target.value)}
						placeholder="Опишите причину визита"
						rows={5}
						maxLength={1000}
					/>
				</label>
			</div>
		</section>
	)
}

export default AppointmentFilters

