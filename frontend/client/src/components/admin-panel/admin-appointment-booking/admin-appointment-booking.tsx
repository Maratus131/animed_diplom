import { DatePicker } from 'antd'
import dayjs from 'dayjs'
import { useEffect, useMemo, useState } from 'react'
import { useAppDispatch } from '../../../hooks'
import {
	createAppointmentAction,
	fetchDoctorAvailableDatesAction,
	fetchClientsOptionsAction,
	fetchDoctorSlotsListAction,
	fetchDoctorsByServiceAction,
	fetchPetsByClientIdAction,
	fetchServicesListAction,
} from '../../../store/api-actions'
import type { ClientOption } from '../../../store/api-actions/lookups'
import { DoctorSlotDto } from '../../../types/appointment'
import { DoctorDto } from '../../../types/doctor'
import { PetApiDtoResponse } from '../../../types/pet-info'
import { ServiceCatalogDto } from '../../../types/service'
import './admin-appointment-booking.css'

function formatClientLabel(client: ClientOption) {
	return `${client.last_name} ${client.first_name}`.trim()
}

function padTwoDigits(value: number) {
	return String(value).padStart(2, '0')
}

function toDatetimeLocalValue(date: Date) {
	return [
		`${date.getFullYear()}-${padTwoDigits(date.getMonth() + 1)}-${padTwoDigits(date.getDate())}`,
		`${padTwoDigits(date.getHours())}:${padTwoDigits(date.getMinutes())}`,
	].join('T')
}

function toApiLocalDateTime(datetimeLocal: string) {
	if (!datetimeLocal) {
		return datetimeLocal
	}

	return datetimeLocal.length === 16 ? `${datetimeLocal}:00` : datetimeLocal
}

function AdminAppointmentBooking() {
	const dispatch = useAppDispatch()
	const [clients, setClients] = useState<ClientOption[]>([])
	const [services, setServices] = useState<ServiceCatalogDto[]>([])
	const [pets, setPets] = useState<PetApiDtoResponse[]>([])
	const [serviceDoctors, setServiceDoctors] = useState<DoctorDto[]>([])
	const [slots, setSlots] = useState<DoctorSlotDto[]>([])

	const [selectedClientId, setSelectedClientId] = useState('')
	const [selectedPetId, setSelectedPetId] = useState('')
	const [selectedServiceId, setSelectedServiceId] = useState<number | null>(null)
	const [selectedDoctorId, setSelectedDoctorId] = useState('')
	const [selectedDate, setSelectedDate] = useState(() => new Date().toISOString().slice(0, 10))
	const [selectedSlotId, setSelectedSlotId] = useState('')
	const [visibleMonth, setVisibleMonth] = useState(() => dayjs().format('YYYY-MM'))
	const [availableSlotDates, setAvailableSlotDates] = useState<string[]>([])
	const [availableDatesVersion, setAvailableDatesVersion] = useState(0)
	const [visitReason, setVisitReason] = useState('')
	const [isWalkIn, setIsWalkIn] = useState(false)
	const [walkInDatetime, setWalkInDatetime] = useState(() => toDatetimeLocalValue(new Date()))

	const [isBootLoading, setIsBootLoading] = useState(false)
	const [isPetsLoading, setIsPetsLoading] = useState(false)
	const [isDoctorsLoading, setIsDoctorsLoading] = useState(false)
	const [isSlotsLoading, setIsSlotsLoading] = useState(false)
	const [isSubmitting, setIsSubmitting] = useState(false)
	const [errorMessage, setErrorMessage] = useState('')
	const [successMessage, setSuccessMessage] = useState('')

	const selectedClient = useMemo(
		() => clients.find((client) => client.id === selectedClientId) ?? null,
		[clients, selectedClientId],
	)
	const availableSlots = useMemo(
		() => (isWalkIn ? [] : slots.filter((slot) => slot.status === 'AVAILABLE')),
		[isWalkIn, slots],
	)
	const availableDatesSet = useMemo(() => new Set(availableSlotDates), [availableSlotDates])

	useEffect(() => {
		let isMounted = true
		setIsBootLoading(true)
		setErrorMessage('')

		Promise.all([
			dispatch(fetchClientsOptionsAction()),
			dispatch(fetchServicesListAction()),
		])
			.then(([clientsAction, servicesAction]) => {
				if (!isMounted) {
					return
				}

				if (!fetchClientsOptionsAction.fulfilled.match(clientsAction) || !fetchServicesListAction.fulfilled.match(servicesAction)) {
					setClients([])
					setServices([])
					setErrorMessage('Не удалось загрузить данные.')
					return
				}

				const nextClients = clientsAction.payload
				const nextServices = servicesAction.payload
				setClients(nextClients)
				setServices(nextServices)
				setSelectedClientId(nextClients[0]?.id ?? '')
				setSelectedServiceId(nextServices[0]?.id ?? null)
			})
			.catch((error) => {
				if (!isMounted) {
					return
				}

				setClients([])
				setServices([])
				setErrorMessage(error instanceof Error ? error.message : 'Не удалось загрузить данные.')
			})
			.finally(() => {
				if (isMounted) {
					setIsBootLoading(false)
				}
			})

		return () => {
			isMounted = false
		}
	}, [dispatch])

	useEffect(() => {
		if (!selectedClientId) {
			setPets([])
			setSelectedPetId('')
			return
		}

		let isMounted = true
		setIsPetsLoading(true)
		setErrorMessage('')

		dispatch(fetchPetsByClientIdAction({ clientId: selectedClientId }))
			.then((resultAction) => {
				if (!isMounted) {
					return
				}

				if (fetchPetsByClientIdAction.fulfilled.match(resultAction)) {
					setPets(resultAction.payload)
					setSelectedPetId(resultAction.payload[0]?.id ?? '')
					return
				}

				setPets([])
				setSelectedPetId('')
				setErrorMessage(resultAction.payload ?? 'Не удалось загрузить питомцев.')
			})
			.finally(() => {
				if (isMounted) {
					setIsPetsLoading(false)
				}
			})

		return () => {
			isMounted = false
		}
	}, [dispatch, selectedClientId])

	useEffect(() => {
		if (!selectedServiceId) {
			setServiceDoctors([])
			setSelectedDoctorId('')
			return
		}

		let isMounted = true
		setIsDoctorsLoading(true)
		setErrorMessage('')

		dispatch(fetchDoctorsByServiceAction({ serviceId: selectedServiceId }))
			.then((resultAction) => {
				if (!isMounted) {
					return
				}

				if (fetchDoctorsByServiceAction.fulfilled.match(resultAction)) {
					setServiceDoctors(resultAction.payload)
					setSelectedDoctorId(resultAction.payload[0]?.doctor_id ?? '')
					return
				}

				setServiceDoctors([])
				setSelectedDoctorId('')
				setErrorMessage(resultAction.payload ?? 'Не удалось загрузить врачей.')
			})
			.finally(() => {
				if (isMounted) {
					setIsDoctorsLoading(false)
				}
			})

		return () => {
			isMounted = false
		}
	}, [dispatch, selectedServiceId])

	useEffect(() => {
		if (isWalkIn) {
			setSlots([])
			setSelectedSlotId('')
			setIsSlotsLoading(false)
			return
		}

		if (!selectedDoctorId || !selectedDate) {
			setSlots([])
			setSelectedSlotId('')
			return
		}

		let isMounted = true
		setIsSlotsLoading(true)
		setErrorMessage('')
		setSelectedSlotId('')

		dispatch(fetchDoctorSlotsListAction({ doctorId: selectedDoctorId, date: selectedDate }))
			.then((resultAction) => {
				if (!isMounted) {
					return
				}

				if (fetchDoctorSlotsListAction.fulfilled.match(resultAction)) {
					setSlots(resultAction.payload)
					return
				}

				setSlots([])
				setErrorMessage(resultAction.payload ?? 'Не удалось загрузить слоты.')
			})
			.finally(() => {
				if (isMounted) {
					setIsSlotsLoading(false)
				}
			})

		return () => {
			isMounted = false
		}
	}, [dispatch, isWalkIn, selectedDate, selectedDoctorId])

	useEffect(() => {
		if (isWalkIn || !selectedDoctorId) {
			setAvailableSlotDates([])
			return
		}

		const monthStart = dayjs(`${visibleMonth}-01`).startOf('month')
		const monthEnd = monthStart.endOf('month')
		let isMounted = true

		dispatch(fetchDoctorAvailableDatesAction({
			doctorId: selectedDoctorId,
			date_from: monthStart.format('YYYY-MM-DD'),
			date_to: monthEnd.format('YYYY-MM-DD'),
		}))
			.then((resultAction) => {
				if (!isMounted) {
					return
				}

				if (fetchDoctorAvailableDatesAction.fulfilled.match(resultAction)) {
					setAvailableSlotDates(resultAction.payload)
					return
				}

				setAvailableSlotDates([])
			})

		return () => {
			isMounted = false
		}
	}, [availableDatesVersion, dispatch, isWalkIn, selectedDoctorId, visibleMonth])

	const handleSubmit = async () => {
		const trimmedReason = visitReason.trim()

		if (!selectedClientId || !selectedPetId || !selectedServiceId || !selectedDoctorId || !trimmedReason) {
			setErrorMessage('Заполните все обязательные поля.')
			return
		}

		if (isWalkIn) {
			if (!walkInDatetime) {
				setErrorMessage('Укажите дату и время экстренного визита.')
				return
			}
		} else if (!selectedSlotId) {
			setErrorMessage('Выберите слот.')
			return
		}

		setIsSubmitting(true)
		setErrorMessage('')
		setSuccessMessage('')

		const resultAction = await dispatch(createAppointmentAction({
			client_id: selectedClientId,
			pet_id: selectedPetId,
			service_id: selectedServiceId,
			...(isWalkIn
				? { doctor_id: selectedDoctorId, datetime: toApiLocalDateTime(walkInDatetime) }
				: { slot_id: selectedSlotId }
			),
			visit_reason: trimmedReason,
		}))

		setIsSubmitting(false)

		if (!createAppointmentAction.fulfilled.match(resultAction)) {
			setErrorMessage(resultAction.payload ?? 'Не удалось создать прием.')
			return
		}

		setSuccessMessage('Прием успешно создан.')
		setSelectedSlotId('')
		setVisitReason('')
		setAvailableDatesVersion((version) => version + 1)

		if (!isWalkIn && selectedDoctorId && selectedDate) {
			setIsSlotsLoading(true)
			dispatch(fetchDoctorSlotsListAction({ doctorId: selectedDoctorId, date: selectedDate }))
				.then((slotsAction) => {
					if (fetchDoctorSlotsListAction.fulfilled.match(slotsAction)) {
						setSlots(slotsAction.payload)
					} else {
						setSlots([])
					}
				})
				.finally(() => setIsSlotsLoading(false))
		}
	}

	return (
		<section className="admin-page__panel admin-appointment-booking" aria-label="Запись клиента на прием">
			<div className="admin-page__panel-head">
				<div>
					<h2 className="admin-page__panel-title">Записать клиента</h2>
					<p className="admin-page__panel-text">
						Сценарий: клиент пришел без аккаунта, администратор оформляет запись на месте.
					</p>
				</div>

				<label className="admin-appointment-booking__walkin-toggle">
					<input
						type="checkbox"
						checked={isWalkIn}
						onChange={(evt) => {
							const nextValue = evt.target.checked
							setIsWalkIn(nextValue)
							setErrorMessage('')
							setSuccessMessage('')
							setSelectedSlotId('')
							if (nextValue) {
								setWalkInDatetime(toDatetimeLocalValue(new Date()))
							}
						}}
					/>
					<span>Экстренно (без слота)</span>
				</label>
			</div>

			<div className="admin-appointment-booking__grid">
				<label>
					<span>Клиент</span>
					<select className="app-field-select" value={selectedClientId} onChange={(evt) => setSelectedClientId(evt.target.value)} disabled={isBootLoading || clients.length === 0}>
						<option value="" disabled>{isBootLoading ? 'Загрузка...' : 'Выберите клиента'}</option>
						{clients.map((client) => (
							<option key={client.id} value={client.id}>
								{formatClientLabel(client)} ({client.phone_number})
							</option>
						))}
					</select>
				</label>

				<label>
					<span>Питомец</span>
					<select className="app-field-select" value={selectedPetId} onChange={(evt) => setSelectedPetId(evt.target.value)} disabled={isPetsLoading || pets.length === 0}>
						<option value="" disabled>{isPetsLoading ? 'Загрузка...' : 'Выберите питомца'}</option>
						{pets.map((pet) => (
							<option key={pet.id} value={pet.id}>{pet.pet_name}</option>
						))}
					</select>
				</label>

				<label>
					<span>Услуга</span>
					<select className="app-field-select" value={selectedServiceId ?? ''} onChange={(evt) => setSelectedServiceId(Number(evt.target.value))} disabled={isBootLoading || services.length === 0}>
						<option value="" disabled>{isBootLoading ? 'Загрузка...' : 'Выберите услугу'}</option>
						{services.map((service) => (
							<option key={service.id} value={service.id}>
								{service.name} ({service.price} ₽)
							</option>
						))}
					</select>
				</label>

				<label>
					<span>Врач</span>
					<select className="app-field-select" value={selectedDoctorId} onChange={(evt) => setSelectedDoctorId(evt.target.value)} disabled={isDoctorsLoading || serviceDoctors.length === 0}>
						<option value="" disabled>{isDoctorsLoading ? 'Загрузка...' : 'Выберите врача'}</option>
						{serviceDoctors.map((doctor) => (
							<option key={doctor.doctor_id} value={doctor.doctor_id}>
								{doctor.last_name} {doctor.first_name}
							</option>
						))}
					</select>
				</label>

				{isWalkIn ? (
					<label>
						<span>Дата и время</span>
						<input
							className="app-field-input"
							type="datetime-local"
							value={walkInDatetime}
							onChange={(evt) => setWalkInDatetime(evt.target.value)}
						/>
					</label>
				) : (
					<label>
						<span>Дата</span>
						<DatePicker
							value={selectedDate ? dayjs(selectedDate, 'YYYY-MM-DD') : null}
							onChange={(date) => {
								const nextDate = date ? date.format('YYYY-MM-DD') : ''
								setSelectedDate(nextDate)
								if (nextDate) {
									setVisibleMonth(dayjs(nextDate).format('YYYY-MM'))
								}
							}}
							onPanelChange={(value) => setVisibleMonth(dayjs(value).format('YYYY-MM'))}
							format="DD.MM.YYYY"
							className="admin-appointment-booking__date-picker app-field-date"
							popupClassName="admin-appointment-booking__calendar-popup"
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
									<div className="admin-appointment-booking__calendar-cell">
										{info.originNode}
										<span className="admin-appointment-booking__calendar-dot" />
									</div>
								)
							}}
						/>
					</label>
				)}

				<label>
					<span>Причина визита</span>
					<input className="app-field-input" value={visitReason} onChange={(evt) => setVisitReason(evt.target.value)} placeholder="Кратко опишите причину" />
				</label>
			</div>

			{!isWalkIn && (
				<div className="admin-appointment-booking__slots-wrap">
					<div className="admin-appointment-booking__slots-title">Свободные слоты</div>
					{isSlotsLoading ? (
						<p className="admin-page__panel-text">Загрузка слотов...</p>
					) : availableSlots.length === 0 ? (
						<p className="admin-page__panel-text">На выбранную дату свободных слотов нет.</p>
					) : (
						<div className="admin-appointment-booking__slots">
							{availableSlots.map((slot) => {
								const isActive = selectedSlotId === slot.id
								return (
									<button
										key={slot.id}
										type="button"
										className={`admin-appointment-booking__slot${isActive ? ' admin-appointment-booking__slot--active' : ''}`}
										onClick={() => setSelectedSlotId(slot.id)}
									>
										{slot.start_time.slice(0, 5)} - {slot.end_time.slice(0, 5)}
									</button>
								)
							})}
						</div>
					)}
				</div>
			)}

			{selectedClient ? (
				<p className="admin-page__panel-text">
					Текущий клиент: {formatClientLabel(selectedClient)}
				</p>
			) : null}

			{errorMessage ? <p className="admin-appointment-booking__error">{errorMessage}</p> : null}
			{successMessage ? <p className="admin-appointment-booking__success">{successMessage}</p> : null}

			<div className="admin-page__actions">
				<button type="button" className="admin-page__button admin-page__button--primary" onClick={handleSubmit} disabled={isSubmitting}>
					{isSubmitting ? 'Создание...' : 'Создать прием'}
				</button>
			</div>
		</section>
	)
}

export default AdminAppointmentBooking
