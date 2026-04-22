import { Empty, Spin } from 'antd'
import { DoctorSlotDto } from '../../types/appointment'

type AppointmentSlotsProps = {
	slots: DoctorSlotDto[]
	isLoading: boolean
	selectedSlotId: string | null
	onSelectSlot: (slotId: string) => void
}

function AppointmentSlots({
	slots,
	isLoading,
	selectedSlotId,
	onSelectSlot,
}: AppointmentSlotsProps) {
	return (
		<section className="appointments-page__panel" aria-label="Доступные слоты">
			<div className="appointments-page__panel-head">
				<h2 className="appointments-page__panel-title">Доступное время</h2>
				<p className="appointments-page__panel-text">
					Свободные интервалы подгружаются для выбранных врача и даты.
				</p>
			</div>

			{isLoading ? (
				<div className="appointments-page__slots-loader">
					<Spin size="large" />
				</div>
			) : slots.length === 0 ? (
				<div className="appointments-page__slots-empty">
					<Empty description="На выбранную дату свободных слотов пока нет" />
				</div>
			) : (
				<div className="appointments-page__slots-grid">
					{slots.map((slot) => {
						const isSelected = slot.id === selectedSlotId

						return (
							<button
								key={slot.id}
								type="button"
								className={`appointments-page__slot-button${isSelected ? ' appointments-page__slot-button--selected' : ''}`}
								onClick={() => onSelectSlot(slot.id)}
							>
								<span className="appointments-page__slot-time">{slot.start_time.slice(0, 5)}</span>
								<span className="appointments-page__slot-time appointments-page__slot-time--secondary">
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
