import { DatePicker, Form, Input, Select } from 'antd'
import dayjs from 'dayjs'
import { DoctorDto } from '../../types/doctor'
import { PetDtoResponse } from '../../types/pet-info'

type AppointmentFiltersProps = {
	pets: PetDtoResponse[]
	doctors: DoctorDto[]
	selectedPetId: string | null
	selectedDoctorId: string | null
	selectedDate: string
	visitReason: string
	onPetChange: (value: string) => void
	onDoctorChange: (value: string) => void
	onDateChange: (value: string) => void
	onVisitReasonChange: (value: string) => void
}

function AppointmentFilters({
	pets,
	doctors,
	selectedPetId,
	selectedDoctorId,
	selectedDate,
	visitReason,
	onPetChange,
	onDoctorChange,
	onDateChange,
	onVisitReasonChange,
}: AppointmentFiltersProps) {
	return (
		<section className="appointments-page__panel" aria-label="Параметры записи">
			<div className="appointments-page__panel-head">
				<h2 className="appointments-page__panel-title">Параметры записи</h2>
				<p className="appointments-page__panel-text">
					Выберите питомца, врача и дату приема, чтобы увидеть доступное время.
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
							label: `${doctor.last_name} ${doctor.first_name} · ${doctor.specialization_name}`,
						}))}
						placeholder="Выберите врача"
						showSearch
						optionFilterProp="label"
					/>
				</Form.Item>

				<Form.Item label="Дата приема">
					<DatePicker
						value={selectedDate ? dayjs(selectedDate, 'YYYY-MM-DD') : null}
						onChange={(date) => onDateChange(date ? date.format('YYYY-MM-DD') : '')}
						format="DD.MM.YYYY"
						className="appointments-page__date-picker"
						allowClear={false}
						disabledDate={(current) => current.isBefore(dayjs().startOf('day'))}
					/>
				</Form.Item>

				<Form.Item label="Причина визита">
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
