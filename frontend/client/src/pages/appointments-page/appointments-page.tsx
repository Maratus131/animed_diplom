import dayjs from 'dayjs'
import { Navigate } from 'react-router-dom'
import { useEffect, useMemo, useState } from 'react'
import AppFooter from '../../components/app-footer/app-footer'
import AppHeader from '../../components/app-header/app-header'
import AppointmentFilters from '../../components/appointment-booking/appointment-filters'
import AppointmentSlots from '../../components/appointment-booking/appointment-slots'
import AppointmentSummary from '../../components/appointment-booking/appointment-summary'
import AppointmentsHero from '../../components/appointments-page/appointments-hero/appointments-hero'
import AppointmentsUnavailable from '../../components/appointments-page/appointments-unavailable/appointments-unavailable'
import LoadingSpinner from '../../components/loading-spinner/loading-spinner'
import { APIRoute, AppRoute } from '../../const'
import { useAppDispatch, useAppSelector } from '../../hooks'
import { api } from '../../services/api'
import {
	createAppointmentAction,
	fetchDoctorSlotsAction,
	fetchDoctorsByServiceAction,
	fetchPetsInfoAction,
	fetchServicesAction,
} from '../../store/api-actions'
import {
	getDoctorSlots,
	getDoctorSlotsLoading,
	getPetsInfo,
	getPetsInfoLoading,
	getServices,
	getServicesLoading,
	getUserData,
} from '../../store/selectors'
import { DoctorDto } from '../../types/doctor'
import { isAdminUser, isDoctorUser } from '../../utils/routing'
import './appointments-page.css'

function AppointmentsPage() {
	const dispatch = useAppDispatch()
	const user = useAppSelector(getUserData)
	const pets = useAppSelector(getPetsInfo)
	const isPetsLoading = useAppSelector(getPetsInfoLoading)
	const services = useAppSelector(getServices)
	const isServicesLoading = useAppSelector(getServicesLoading)
	const doctorSlots = useAppSelector(getDoctorSlots)
	const isDoctorSlotsLoading = useAppSelector(getDoctorSlotsLoading)

	const [selectedPetId, setSelectedPetId] = useState<string | null>(null)
	const [selectedServiceId, setSelectedServiceId] = useState<number | null>(null)
	const [serviceDoctors, setServiceDoctors] = useState<DoctorDto[]>([])
	const [isServiceDoctorsLoading, setIsServiceDoctorsLoading] = useState(false)
	const [selectedDoctorId, setSelectedDoctorId] = useState<string | null>(null)
	const [selectedDate, setSelectedDate] = useState(() => new Date().toISOString().slice(0, 10))
	const [selectedSlotId, setSelectedSlotId] = useState<string | null>(null)
	const [visitReason, setVisitReason] = useState('')
	const [isSubmitting, setIsSubmitting] = useState(false)
	const [successMessage, setSuccessMessage] = useState<string | null>(null)
	const [visibleMonth, setVisibleMonth] = useState(() => dayjs().format('YYYY-MM'))
	const [availableSlotDates, setAvailableSlotDates] = useState<string[]>([])
	const [availableDatesVersion, setAvailableDatesVersion] = useState(0)

	useEffect(() => {
		if (!user?.client_id) {
			return
		}

		dispatch(fetchPetsInfoAction(user.client_id))
		dispatch(fetchServicesAction())
	}, [dispatch, user?.client_id])

	useEffect(() => {
		if (!selectedPetId && pets.length > 0) {
			setSelectedPetId(pets[0].id)
		}
	}, [pets, selectedPetId])

	useEffect(() => {
		if (!selectedServiceId && services.length > 0) {
			setSelectedServiceId(services[0].id)
		}
	}, [services, selectedServiceId])

	useEffect(() => {
		if (!selectedServiceId) {
			setServiceDoctors([])
			setSelectedDoctorId(null)
			return
		}

		let isMounted = true
		setIsServiceDoctorsLoading(true)
		dispatch(fetchDoctorsByServiceAction({ serviceId: selectedServiceId }))
			.then((resultAction) => {
				if (!isMounted) {
					return
				}

				if (fetchDoctorsByServiceAction.fulfilled.match(resultAction)) {
					const doctors = resultAction.payload
					setServiceDoctors(doctors)

					setSelectedDoctorId((prevDoctorId) => {
						if (prevDoctorId && doctors.some((doctor) => doctor.doctor_id === prevDoctorId)) {
							return prevDoctorId
						}
						return doctors[0]?.doctor_id ?? null
					})
					return
				}

				setServiceDoctors([])
				setSelectedDoctorId(null)
			})
			.finally(() => {
				if (isMounted) {
					setIsServiceDoctorsLoading(false)
				}
			})

		return () => {
			isMounted = false
		}
	}, [dispatch, selectedServiceId])

	useEffect(() => {
		if (!selectedDoctorId || !selectedDate) {
			setSelectedSlotId(null)
			return
		}

		setSelectedSlotId(null)
		dispatch(fetchDoctorSlotsAction({
			doctorId: selectedDoctorId,
			date: selectedDate,
		}))
	}, [dispatch, selectedDate, selectedDoctorId])

	useEffect(() => {
		if (!selectedDoctorId) {
			setAvailableSlotDates([])
			return
		}

		const monthStart = dayjs(`${visibleMonth}-01`).startOf('month')
		const monthEnd = monthStart.endOf('month')
		let isMounted = true

		api.get<string[]>(`${APIRoute.Slots}/doctor/${selectedDoctorId}/available-dates`, {
			params: {
				date_from: monthStart.format('YYYY-MM-DD'),
				date_to: monthEnd.format('YYYY-MM-DD'),
			},
		})
			.then(({ data }) => {
				if (isMounted) {
					setAvailableSlotDates(data)
				}
			})
			.catch(() => {
				if (isMounted) {
					setAvailableSlotDates([])
				}
			})

		return () => {
			isMounted = false
		}
	}, [availableDatesVersion, selectedDoctorId, visibleMonth])

	const availableSlots = useMemo(
		() => (selectedDoctorId ? doctorSlots.filter((slot) => slot.status === 'AVAILABLE') : []),
		[doctorSlots, selectedDoctorId]
	)

	const selectedPet = useMemo(
		() => pets.find((pet) => pet.id === selectedPetId) ?? null,
		[pets, selectedPetId]
	)

	const selectedService = useMemo(
		() => services.find((service) => service.id === selectedServiceId) ?? null,
		[services, selectedServiceId]
	)

	const selectedDoctor = useMemo(
		() => serviceDoctors.find((doctor) => doctor.doctor_id === selectedDoctorId) ?? null,
		[selectedDoctorId, serviceDoctors]
	)

	const selectedSlot = useMemo(
		() => availableSlots.find((slot) => slot.id === selectedSlotId) ?? null,
		[availableSlots, selectedSlotId]
	)

	if (!user || isPetsLoading || isServicesLoading) {
		return <LoadingSpinner />
	}

	if (isAdminUser(user)) {
		return <Navigate to={AppRoute.AdminAppointments} />
	}

	if (isDoctorUser(user) && !user.client_id) {
		return <Navigate to={`${AppRoute.Profile}#appointments`} />
	}

	if (!user.client_id) {
		return (
			<div className="page appointments-page">
				<div className="page__container appointments-page__container">
					<AppHeader />

					<main className="appointments-page__main">
						<AppointmentsUnavailable />
					</main>

					<AppFooter />
				</div>
			</div>
		)
	}

	return (
		<div className="page appointments-page">
			<div className="page__container appointments-page__container">
				<AppHeader />

				<main className="appointments-page__main">
					<AppointmentsHero
						successMessage={successMessage}
						onCloseMessage={() => setSuccessMessage(null)}
					/>

					<div className="appointments-page__grid">
						<AppointmentFilters
							pets={pets}
							services={services}
							doctors={serviceDoctors}
							selectedPetId={selectedPetId}
							selectedServiceId={selectedServiceId}
							selectedDoctorId={selectedDoctorId}
							selectedDate={selectedDate}
							availableSlotDates={availableSlotDates}
							visitReason={visitReason}
							onPetChange={setSelectedPetId}
							onServiceChange={(serviceId) => {
								setSelectedServiceId(serviceId)
								setSelectedSlotId(null)
								setSelectedDoctorId(null)
								setAvailableSlotDates([])
							}}
							onDoctorChange={(doctorId) => {
								setSelectedDoctorId(doctorId)
								setSelectedSlotId(null)
							}}
							onDateChange={(date) => {
								setSelectedDate(date)
								if (date) {
									setVisibleMonth(dayjs(date).format('YYYY-MM'))
								}
							}}
							onVisibleMonthChange={setVisibleMonth}
							onVisitReasonChange={setVisitReason}
						/>

						<div className="appointments-page__content">
							<AppointmentSlots
								slots={availableSlots}
								isLoading={isDoctorSlotsLoading || isServiceDoctorsLoading}
								isDoctorSelected={Boolean(selectedDoctorId)}
								selectedSlotId={selectedSlotId}
								onSelectSlot={setSelectedSlotId}
							/>

							<AppointmentSummary
								selectedPet={selectedPet}
								selectedService={selectedService}
								selectedDoctor={selectedDoctor}
								selectedDate={selectedDate}
								selectedSlot={selectedSlot}
								visitReason={visitReason}
								isSubmitting={isSubmitting}
								onSubmit={async () => {
									if (!user.client_id || !selectedPetId || !selectedServiceId || !selectedSlotId || !visitReason.trim()) {
										return
									}

									setIsSubmitting(true)
									try {
										const resultAction = await dispatch(createAppointmentAction({
											client_id: user.client_id,
											pet_id: selectedPetId,
											service_id: selectedServiceId,
											slot_id: selectedSlotId,
											visit_reason: visitReason.trim(),
										}))

										if (createAppointmentAction.fulfilled.match(resultAction)) {
											setSuccessMessage('Запись успешно создана. Слот забронирован.')
											setSelectedSlotId(null)
											setVisitReason('')
											setAvailableDatesVersion((version) => version + 1)

											if (selectedDoctorId && selectedDate) {
												dispatch(fetchDoctorSlotsAction({
													doctorId: selectedDoctorId,
													date: selectedDate,
												}))
											}
										}
									} finally {
										setIsSubmitting(false)
									}
								}}
							/>
						</div>
					</div>
				</main>

				<AppFooter />
			</div>
		</div>
	)
}

export default AppointmentsPage
