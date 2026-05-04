import { useEffect, useMemo, useState } from 'react'
import { APIRoute } from '../../../const'
import { useAppDispatch } from '../../../hooks'
import { api } from '../../../services/api'
import { createAppointmentAction } from '../../../store/api-actions'
import { DoctorSlotDto } from '../../../types/appointment'
import { DoctorDto } from '../../../types/doctor'
import { PetApiDtoResponse } from '../../../types/pet-info'
import { ServiceCatalogDto } from '../../../types/service'
import './admin-appointment-booking.css'

type ClientOption = {
	id: string
	first_name: string
	last_name: string
	phone_number: string
	login?: string | null
}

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

	useEffect(() => {
		let isMounted = true
		setIsBootLoading(true)
		setErrorMessage('')

		Promise.all([
			api.get<ClientOption[]>(APIRoute.Clients),
			api.get<ServiceCatalogDto[]>(APIRoute.Services),
		])
			.then(([clientsResponse, servicesResponse]) => {
				if (!isMounted) {
					return
				}

				const nextClients = clientsResponse.data
				const nextServices = servicesResponse.data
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
				setErrorMessage(error instanceof Error ? error.message : '\u041d\u0435 \u0443\u0434\u0430\u043b\u043e\u0441\u044c \u0437\u0430\u0433\u0440\u0443\u0437\u0438\u0442\u044c \u0434\u0430\u043d\u043d\u044b\u0435.')
			})
			.finally(() => {
				if (isMounted) {
					setIsBootLoading(false)
				}
			})

		return () => {
			isMounted = false
		}
	}, [])

	useEffect(() => {
		if (!selectedClientId) {
			setPets([])
			setSelectedPetId('')
			return
		}

		let isMounted = true
		setIsPetsLoading(true)
		setErrorMessage('')

		api.get<PetApiDtoResponse[]>(`${APIRoute.Pets}/client/${selectedClientId}`)
			.then(({ data }) => {
				if (!isMounted) {
					return
				}
				setPets(data)
				setSelectedPetId(data[0]?.id ?? '')
			})
			.catch((error) => {
				if (!isMounted) {
					return
				}
				setPets([])
				setSelectedPetId('')
				setErrorMessage(error instanceof Error ? error.message : '\u041d\u0435 \u0443\u0434\u0430\u043b\u043e\u0441\u044c \u0437\u0430\u0433\u0440\u0443\u0437\u0438\u0442\u044c \u043f\u0438\u0442\u043e\u043c\u0446\u0435\u0432.')
			})
			.finally(() => {
				if (isMounted) {
					setIsPetsLoading(false)
				}
			})

		return () => {
			isMounted = false
		}
	}, [selectedClientId])

	useEffect(() => {
		if (!selectedServiceId) {
			setServiceDoctors([])
			setSelectedDoctorId('')
			return
		}

		let isMounted = true
		setIsDoctorsLoading(true)
		setErrorMessage('')

		api.get<DoctorDto[]>(`${APIRoute.Services}/${selectedServiceId}/doctors`)
			.then(({ data }) => {
				if (!isMounted) {
					return
				}
				setServiceDoctors(data)
				setSelectedDoctorId(data[0]?.doctor_id ?? '')
			})
			.catch((error) => {
				if (!isMounted) {
					return
				}
				setServiceDoctors([])
				setSelectedDoctorId('')
				setErrorMessage(error instanceof Error ? error.message : '\u041d\u0435 \u0443\u0434\u0430\u043b\u043e\u0441\u044c \u0437\u0430\u0433\u0440\u0443\u0437\u0438\u0442\u044c \u0432\u0440\u0430\u0447\u0435\u0439.')
			})
			.finally(() => {
				if (isMounted) {
					setIsDoctorsLoading(false)
				}
			})

		return () => {
			isMounted = false
		}
	}, [selectedServiceId])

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

		api.get<DoctorSlotDto[]>(`${APIRoute.Slots}/doctor/${selectedDoctorId}`, {
			params: { date: selectedDate },
		})
			.then(({ data }) => {
				if (isMounted) {
					setSlots(data)
				}
			})
			.catch((error) => {
				if (!isMounted) {
					return
				}
				setSlots([])
				setErrorMessage(error instanceof Error ? error.message : '\u041d\u0435 \u0443\u0434\u0430\u043b\u043e\u0441\u044c \u0437\u0430\u0433\u0440\u0443\u0437\u0438\u0442\u044c \u0441\u043b\u043e\u0442\u044b.')
			})
			.finally(() => {
				if (isMounted) {
					setIsSlotsLoading(false)
				}
			})

		return () => {
			isMounted = false
		}
	}, [isWalkIn, selectedDate, selectedDoctorId])

	const handleSubmit = async () => {
		const trimmedReason = visitReason.trim()

		if (!selectedClientId || !selectedPetId || !selectedServiceId || !selectedDoctorId || !trimmedReason) {
			setErrorMessage('\u0417\u0430\u043f\u043e\u043b\u043d\u0438\u0442\u0435 \u0432\u0441\u0435 \u043e\u0431\u044f\u0437\u0430\u0442\u0435\u043b\u044c\u043d\u044b\u0435 \u043f\u043e\u043b\u044f.')
			return
		}

		if (isWalkIn) {
			if (!walkInDatetime) {
				setErrorMessage('\u0423\u043a\u0430\u0436\u0438\u0442\u0435 \u0434\u0430\u0442\u0443 \u0438 \u0432\u0440\u0435\u043c\u044f \u044d\u043a\u0441\u0442\u0440\u0435\u043d\u043d\u043e\u0433\u043e \u0432\u0438\u0437\u0438\u0442\u0430.')
				return
			}
		} else if (!selectedSlotId) {
			setErrorMessage('\u0412\u044b\u0431\u0435\u0440\u0438\u0442\u0435 \u0441\u043b\u043e\u0442.')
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
			setErrorMessage(resultAction.payload ?? '\u041d\u0435 \u0443\u0434\u0430\u043b\u043e\u0441\u044c \u0441\u043e\u0437\u0434\u0430\u0442\u044c \u043f\u0440\u0438\u0435\u043c.')
			return
		}

		setSuccessMessage('\u041f\u0440\u0438\u0435\u043c \u0443\u0441\u043f\u0435\u0448\u043d\u043e \u0441\u043e\u0437\u0434\u0430\u043d.')
		setSelectedSlotId('')
		setVisitReason('')

		if (!isWalkIn && selectedDoctorId && selectedDate) {
			setIsSlotsLoading(true)
			api.get<DoctorSlotDto[]>(`${APIRoute.Slots}/doctor/${selectedDoctorId}`, { params: { date: selectedDate } })
				.then(({ data }) => setSlots(data))
				.catch(() => setSlots([]))
				.finally(() => setIsSlotsLoading(false))
		}
	}

	return (
		<section className="admin-page__panel admin-appointment-booking" aria-label={'\u0417\u0430\u043f\u0438\u0441\u044c \u043a\u043b\u0438\u0435\u043d\u0442\u0430 \u043d\u0430 \u043f\u0440\u0438\u0435\u043c'}>
			<div className="admin-page__panel-head">
				<div>
					<h2 className="admin-page__panel-title">{'\u0417\u0430\u043f\u0438\u0441\u0430\u0442\u044c \u043a\u043b\u0438\u0435\u043d\u0442\u0430'}</h2>
					<p className="admin-page__panel-text">
						{'\u0421\u0446\u0435\u043d\u0430\u0440\u0438\u0439: \u043a\u043b\u0438\u0435\u043d\u0442 \u043f\u0440\u0438\u0448\u0435\u043b \u0431\u0435\u0437 \u0430\u043a\u043a\u0430\u0443\u043d\u0442\u0430, \u0430\u0434\u043c\u0438\u043d\u0438\u0441\u0442\u0440\u0430\u0442\u043e\u0440 \u043e\u0444\u043e\u0440\u043c\u043b\u044f\u0435\u0442 \u0437\u0430\u043f\u0438\u0441\u044c \u043d\u0430 \u043c\u0435\u0441\u0442\u0435.'}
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
					<span>{'\u042d\u043a\u0441\u0442\u0440\u0435\u043d\u043d\u043e (\u0431\u0435\u0437 \u0441\u043b\u043e\u0442\u0430)'}</span>
				</label>
			</div>

			<div className="admin-appointment-booking__grid">
				<label>
					<span>{'\u041a\u043b\u0438\u0435\u043d\u0442'}</span>
					<select className="app-field-select" value={selectedClientId} onChange={(evt) => setSelectedClientId(evt.target.value)} disabled={isBootLoading || clients.length === 0}>
						<option value="" disabled>{isBootLoading ? '\u0417\u0430\u0433\u0440\u0443\u0437\u043a\u0430...' : '\u0412\u044b\u0431\u0435\u0440\u0438\u0442\u0435 \u043a\u043b\u0438\u0435\u043d\u0442\u0430'}</option>
						{clients.map((client) => (
							<option key={client.id} value={client.id}>
								{formatClientLabel(client)} ({client.phone_number})
							</option>
						))}
					</select>
				</label>

				<label>
					<span>{'\u041f\u0438\u0442\u043e\u043c\u0435\u0446'}</span>
					<select className="app-field-select" value={selectedPetId} onChange={(evt) => setSelectedPetId(evt.target.value)} disabled={isPetsLoading || pets.length === 0}>
						<option value="" disabled>{isPetsLoading ? '\u0417\u0430\u0433\u0440\u0443\u0437\u043a\u0430...' : '\u0412\u044b\u0431\u0435\u0440\u0438\u0442\u0435 \u043f\u0438\u0442\u043e\u043c\u0446\u0430'}</option>
						{pets.map((pet) => (
							<option key={pet.id} value={pet.id}>{pet.pet_name}</option>
						))}
					</select>
				</label>

				<label>
					<span>{'\u0423\u0441\u043b\u0443\u0433\u0430'}</span>
					<select className="app-field-select" value={selectedServiceId ?? ''} onChange={(evt) => setSelectedServiceId(Number(evt.target.value))} disabled={isBootLoading || services.length === 0}>
						<option value="" disabled>{isBootLoading ? '\u0417\u0430\u0433\u0440\u0443\u0437\u043a\u0430...' : '\u0412\u044b\u0431\u0435\u0440\u0438\u0442\u0435 \u0443\u0441\u043b\u0443\u0433\u0443'}</option>
						{services.map((service) => (
							<option key={service.id} value={service.id}>
								{service.name} ({service.price} ₽)
							</option>
						))}
					</select>
				</label>

				<label>
					<span>{'\u0412\u0440\u0430\u0447'}</span>
					<select className="app-field-select" value={selectedDoctorId} onChange={(evt) => setSelectedDoctorId(evt.target.value)} disabled={isDoctorsLoading || serviceDoctors.length === 0}>
						<option value="" disabled>{isDoctorsLoading ? '\u0417\u0430\u0433\u0440\u0443\u0437\u043a\u0430...' : '\u0412\u044b\u0431\u0435\u0440\u0438\u0442\u0435 \u0432\u0440\u0430\u0447\u0430'}</option>
						{serviceDoctors.map((doctor) => (
							<option key={doctor.doctor_id} value={doctor.doctor_id}>
								{doctor.last_name} {doctor.first_name}
							</option>
						))}
					</select>
				</label>

				{isWalkIn ? (
					<label>
						<span>{'\u0414\u0430\u0442\u0430 \u0438 \u0432\u0440\u0435\u043c\u044f'}</span>
						<input
							className="app-field-input"
							type="datetime-local"
							value={walkInDatetime}
							onChange={(evt) => setWalkInDatetime(evt.target.value)}
						/>
					</label>
				) : (
					<label>
						<span>{'\u0414\u0430\u0442\u0430'}</span>
						<input className="app-field-input" type="date" value={selectedDate} onChange={(evt) => setSelectedDate(evt.target.value)} />
					</label>
				)}

				<label>
					<span>{'\u041f\u0440\u0438\u0447\u0438\u043d\u0430 \u0432\u0438\u0437\u0438\u0442\u0430'}</span>
					<input className="app-field-input" value={visitReason} onChange={(evt) => setVisitReason(evt.target.value)} placeholder={'\u041a\u0440\u0430\u0442\u043a\u043e \u043e\u043f\u0438\u0448\u0438\u0442\u0435 \u043f\u0440\u0438\u0447\u0438\u043d\u0443'} />
				</label>
			</div>

			{!isWalkIn && (
				<div className="admin-appointment-booking__slots-wrap">
					<div className="admin-appointment-booking__slots-title">{'\u0421\u0432\u043e\u0431\u043e\u0434\u043d\u044b\u0435 \u0441\u043b\u043e\u0442\u044b'}</div>
					{isSlotsLoading ? (
						<p className="admin-page__panel-text">{'\u0417\u0430\u0433\u0440\u0443\u0437\u043a\u0430 \u0441\u043b\u043e\u0442\u043e\u0432...'}</p>
					) : availableSlots.length === 0 ? (
						<p className="admin-page__panel-text">{'\u041d\u0430 \u0432\u044b\u0431\u0440\u0430\u043d\u043d\u0443\u044e \u0434\u0430\u0442\u0443 \u0441\u0432\u043e\u0431\u043e\u0434\u043d\u044b\u0445 \u0441\u043b\u043e\u0442\u043e\u0432 \u043d\u0435\u0442.'}</p>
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

			{selectedClient && (
				<p className="admin-page__panel-text">
					{'\u0422\u0435\u043a\u0443\u0449\u0438\u0439 \u043a\u043b\u0438\u0435\u043d\u0442'}: {formatClientLabel(selectedClient)}
				</p>
			)}

			{errorMessage && <p className="admin-appointment-booking__error">{errorMessage}</p>}
			{successMessage && <p className="admin-appointment-booking__success">{successMessage}</p>}

			<div className="admin-page__actions">
				<button type="button" className="admin-page__button admin-page__button--primary" onClick={handleSubmit} disabled={isSubmitting}>
					{isSubmitting ? '\u0421\u043e\u0437\u0434\u0430\u043d\u0438\u0435...' : '\u0421\u043e\u0437\u0434\u0430\u0442\u044c \u043f\u0440\u0438\u0435\u043c'}
				</button>
			</div>
		</section>
	)
}

export default AdminAppointmentBooking
