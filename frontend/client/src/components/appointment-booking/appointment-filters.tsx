import { DatePicker, Form, Input, Select } from 'antd'
import dayjs from 'dayjs'
import { useMemo } from 'react'
import { DoctorDto } from '../../types/doctor'
import { PetDtoResponse } from '../../types/pet-info'

type AppointmentFiltersProps = {
	pets: PetDtoResponse[]
	doctors: DoctorDto[]
	selectedPetId: string | null
	selectedDoctorId: string | null
	selectedDate: string
	availableSlotDates: string[]
	visitReason: string
	onPetChange: (value: string) => void
	onDoctorChange: (value: string) => void
	onDateChange: (value: string) => void
	onVisibleMonthChange: (month: string) => void
	onVisitReasonChange: (value: string) => void
}

function AppointmentFilters({
	pets,
	doctors,
	selectedPetId,
	selectedDoctorId,
	selectedDate,
	availableSlotDates,
	visitReason,
	onPetChange,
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
					Выберите питомца, врача и дату приёма, чтобы увидеть доступное время.
				</p>
			</div>

			<Form layout="vertical" className="appointments-page__form">
				<Form.Item label="Питомец">
					<Select
						value={selectedPetId ?? undefined}
						onChange={onPetChange}
						options={pets.map((pet) => ({
							value: pet.id,
							label: pet.petName,
						}))}
						placeholder="Выберите питомца"
					/>
				</Form.Item>

				<Form.Item label="Врач">
					<Select
						value={selectedDoctorId ?? undefined}
						onChange={onDoctorChange}
						options={doctors.map((doctor) => ({
							value: doctor.doctor_id,
							label: `${doctor.last_name} ${doctor.first_name} • ${doctor.specialization_name}`,
						}))}
						placeholder="Выберите врача"
						showSearch
						optionFilterProp="label"
					/>
				</Form.Item>

				<Form.Item label="Дата приёма">
					<DatePicker
						value={selectedDate ? dayjs(selectedDate, 'YYYY-MM-DD') : null}
						onChange={(date) => onDateChange(date ? date.format('YYYY-MM-DD') : '')}
						onPanelChange={(value) => onVisibleMonthChange(value.format('YYYY-MM'))}
						format="DD.MM.YYYY"
						className="appointments-page__date-picker"
						popupClassName="appointments-page__calendar-popup"
						allowClear={false}
						disabledDate={(current) => current.isBefore(dayjs().startOf('day'))}
						cellRender={(current, info) => {
							if (info.type !== 'date') {
								return info.originNode
							}

							if (!availableDatesSet.has(current.format('YYYY-MM-DD'))) {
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
				</Form.Item>

				<Form.Item label="Комментарий к визиту">
					<Input.TextArea
						value={visitReason}
						onChange={(event) => onVisitReasonChange(event.target.value)}
						placeholder="Опишите причину визита"
						rows={5}
						maxLength={1000}
					/>
				</Form.Item>
			</Form>
		</section>
	)
}

export default AppointmentFilters
