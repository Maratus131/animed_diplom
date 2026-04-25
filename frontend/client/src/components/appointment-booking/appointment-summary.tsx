import { DoctorSlotDto } from '../../types/appointment'
import { DoctorDto } from '../../types/doctor'
import { PetDtoResponse } from '../../types/pet-info'
import { formatDateLong } from '../../utils/date'

type AppointmentSummaryProps = {
	selectedPet: PetDtoResponse | null
	selectedDoctor: DoctorDto | null
	selectedDate: string
	selectedSlot: DoctorSlotDto | null
	visitReason: string
	isSubmitting: boolean
	onSubmit: () => void
}

function AppointmentSummary({
	selectedPet,
	selectedDoctor,
	selectedDate,
	selectedSlot,
	visitReason,
	isSubmitting,
	onSubmit,
}: AppointmentSummaryProps) {
	const isSubmitDisabled = !selectedPet || !selectedDoctor || !selectedSlot || !visitReason.trim()

	return (
		<section className="appointments-page__panel appointments-page__panel--summary" aria-label="Подтверждение записи">
			<div className="appointments-page__panel-head">
				<h2 className="appointments-page__panel-title">Подтверждение записи</h2>
				<p className="appointments-page__panel-text">
					Проверьте выбранные данные перед созданием приема.
				</p>
			</div>

			<div className="appointments-page__summary-grid">
				<div className="appointments-page__summary-item">
					<span>Питомец</span>
					<strong>{selectedPet?.petName ?? 'Не выбран'}</strong>
				</div>
				<div className="appointments-page__summary-item">
					<span>Врач</span>
					<strong>
						{selectedDoctor ? `${selectedDoctor.last_name} ${selectedDoctor.first_name}` : 'Не выбран'}
					</strong>
				</div>
				<div className="appointments-page__summary-item">
					<span>Специализация</span>
					<strong>{selectedDoctor?.specialization_name ?? '—'}</strong>
				</div>
				<div className="appointments-page__summary-item">
					<span>Дата</span>
					<strong>{selectedDate ? formatDateLong(selectedDate) : 'Не выбрана'}</strong>
				</div>
				<div className="appointments-page__summary-item">
					<span>Время</span>
					<strong>{selectedSlot ? `${selectedSlot.start_time.slice(0, 5)} - ${selectedSlot.end_time.slice(0, 5)}` : 'Не выбрано'}</strong>
				</div>
			</div>

			<div className="appointments-page__summary-reason">
				<span>Комментарий к визиту</span>
				<p>{visitReason.trim() || 'Не заполнен'}</p>
			</div>

			<button
				type="button"
				className={`appointments-page__submit-button ${isSubmitDisabled ? 'appointments-page__submit-button--disabled' : ''}`}
				onClick={onSubmit}
				disabled={isSubmitDisabled}
			>
				{isSubmitting ? 'Загрузка...' : 'Записаться на прием'}
			</button>
		</section>
	)
}

export default AppointmentSummary
