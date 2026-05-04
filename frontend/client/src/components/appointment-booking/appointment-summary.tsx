import { DoctorSlotDto } from '../../types/appointment'
import { DoctorDto } from '../../types/doctor'
import { PetDtoResponse } from '../../types/pet-info'
import { ServiceCatalogDto } from '../../types/service'
import { formatDateLong } from '../../utils/date'
import './appointment-summary.css'

type AppointmentSummaryProps = {
	selectedPet: PetDtoResponse | null
	selectedService: ServiceCatalogDto | null
	selectedDoctor: DoctorDto | null
	selectedDate: string
	selectedSlot: DoctorSlotDto | null
	visitReason: string
	isSubmitting: boolean
	onSubmit: () => void
}

function AppointmentSummary({
	selectedPet,
	selectedService,
	selectedDoctor,
	selectedDate,
	selectedSlot,
	visitReason,
	isSubmitting,
	onSubmit,
}: AppointmentSummaryProps) {
	const isSubmitDisabled = !selectedPet || !selectedService || !selectedDoctor || !selectedSlot || !visitReason.trim()

	return (
		<section className="appointment-summary" aria-label="Подтверждение записи">
			<div className="appointment-summary__head">
				<h2 className="appointment-summary__title">Подтверждение записи</h2>
				<p className="appointment-summary__text">
					Проверьте выбранные данные перед созданием приема.
				</p>
			</div>

			<div className="appointment-summary__grid">
				<div className="appointment-summary__item">
					<span>Питомец</span>
					<strong>{selectedPet?.petName ?? 'Не выбран'}</strong>
				</div>
				<div className="appointment-summary__item">
					<span>Услуга</span>
					<strong>{selectedService?.name ?? 'Не выбрана'}</strong>
				</div>
				<div className="appointment-summary__item">
					<span>Длительность</span>
					<strong>{selectedService ? `${selectedService.duration_minutes} мин` : '—'}</strong>
				</div>
				<div className="appointment-summary__item">
					<span>Стоимость</span>
					<strong>{selectedService ? `${selectedService.price} ₽` : '—'}</strong>
				</div>
				<div className="appointment-summary__item">
					<span>Врач</span>
					<strong>
						{selectedDoctor ? `${selectedDoctor.last_name} ${selectedDoctor.first_name}` : 'Не выбран'}
					</strong>
				</div>
				<div className="appointment-summary__item">
					<span>Специализация</span>
					<strong>{selectedDoctor?.specialization_name ?? '—'}</strong>
				</div>
				<div className="appointment-summary__item">
					<span>Дата</span>
					<strong>{selectedDate ? formatDateLong(selectedDate) : 'Не выбрана'}</strong>
				</div>
				<div className="appointment-summary__item">
					<span>Время</span>
					<strong>{selectedSlot ? `${selectedSlot.start_time.slice(0, 5)} - ${selectedSlot.end_time.slice(0, 5)}` : 'Не выбрано'}</strong>
				</div>
			</div>

			<div className="appointment-summary__reason">
				<span>Комментарий к визиту</span>
				<p>{visitReason.trim() || 'Не заполнен'}</p>
			</div>

			<button
				type="button"
				className={`appointment-summary__submit ${isSubmitDisabled ? 'appointment-summary__submit--disabled' : ''}`}
				onClick={onSubmit}
				disabled={isSubmitDisabled}
			>
				{isSubmitting ? 'Загрузка...' : 'Записаться на прием'}
			</button>
		</section>
	)
}

export default AppointmentSummary

