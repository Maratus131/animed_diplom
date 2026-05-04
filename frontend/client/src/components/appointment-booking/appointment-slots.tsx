import { Empty, Spin } from 'antd'
import { DoctorSlotDto } from '../../types/appointment'
import './appointment-slots.css'

type AppointmentSlotsProps = {
	slots: DoctorSlotDto[]
	isLoading: boolean
	isDoctorSelected: boolean
	selectedSlotId: string | null
	onSelectSlot: (slotId: string) => void
}

function AppointmentSlots({
	slots,
	isLoading,
	isDoctorSelected,
	selectedSlotId,
	onSelectSlot,
}: AppointmentSlotsProps) {
	return (
		<section className="appointment-slots" aria-label="Доступные слоты">
			<div className="appointment-slots__head">
				<h2 className="appointment-slots__title">Доступное время</h2>
			</div>

			{isLoading ? (
				<div className="appointment-slots__loader">
					<Spin size="large" />
				</div>
			) : !isDoctorSelected ? (
				<div className="appointment-slots__empty">
					<Empty description="Сначала выберите врача для услуги" />
				</div>
			) : slots.length === 0 ? (
				<div className="appointment-slots__empty">
					<Empty description="На выбранную дату свободных слотов пока нет" />
				</div>
			) : (
				<div className="appointment-slots__grid">
					{slots.map((slot) => {
						const isSelected = slot.id === selectedSlotId

						return (
							<button
								key={slot.id}
								type="button"
								className={`appointment-slots__button${isSelected ? ' appointment-slots__button--selected' : ''}`}
								onClick={() => onSelectSlot(slot.id)}
							>
								<span className="appointment-slots__time">{slot.start_time.slice(0, 5)}</span>
								<span className="appointment-slots__time appointment-slots__time--secondary">
									до {slot.end_time.slice(0, 5)}
								</span>
							</button>
						)
					})}
				</div>
			)}
		</section>
	)
}

export default AppointmentSlots

