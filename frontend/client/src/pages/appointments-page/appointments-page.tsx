import { Alert } from 'antd'
import { Navigate } from 'react-router-dom'
import { useEffect, useMemo, useState } from 'react'
import AppFooter from '../../components/app-footer/app-footer'
import AppHeader from '../../components/app-header/app-header'
import AppointmentFilters from '../../components/appointment-booking/appointment-filters'
import AppointmentSlots from '../../components/appointment-booking/appointment-slots'
import AppointmentSummary from '../../components/appointment-booking/appointment-summary'
import LoadingSpinner from '../../components/loading-spinner/loading-spinner'
import { AppRoute } from '../../const'
import { useAppDispatch, useAppSelector } from '../../hooks'
import { createAppointmentAction, fetchDoctorSlotsAction, fetchDoctorsAction, fetchPetsInfoAction } from '../../store/api-action'
import { getDoctorSlots, getDoctorSlotsLoading, getDoctors, getDoctorsLoading, getPetsInfo, getPetsInfoLoading, getUserData } from '../../store/selectors'
import { isAdminUser, isDoctorUser } from '../../utils/routing'
import './appointments-page.css'

function AppointmentsPage() {
	const dispatch = useAppDispatch()
	const user = useAppSelector(getUserData)
	const pets = useAppSelector(getPetsInfo)
	const isPetsLoading = useAppSelector(getPetsInfoLoading)
	const doctors = useAppSelector(getDoctors)
	const isDoctorsLoading = useAppSelector(getDoctorsLoading)
	const doctorSlots = useAppSelector(getDoctorSlots)
	const isDoctorSlotsLoading = useAppSelector(getDoctorSlotsLoading)

	const [selectedPetId, setSelectedPetId] = useState<string | null>(null)
	const [selectedDoctorId, setSelectedDoctorId] = useState<string | null>(null)
	const [selectedDate, setSelectedDate] = useState(() => new Date().toISOString().slice(0, 10))
	const [selectedSlotId, setSelectedSlotId] = useState<string | null>(null)
	const [visitReason, setVisitReason] = useState('')
	const [isSubmitting, setIsSubmitting] = useState(false)
	const [successMessage, setSuccessMessage] = useState<string | null>(null)

	useEffect(() => {
		if (!user?.client_id) {
			return
		}

		dispatch(fetchPetsInfoAction(user.client_id))
		dispatch(fetchDoctorsAction())
	}, [dispatch, user?.client_id])

	useEffect(() => {
		if (!selectedPetId && pets.length > 0) {
			setSelectedPetId(pets[0].id)
		}
	}, [pets, selectedPetId])

	useEffect(() => {
		if (!selectedDoctorId && doctors.length > 0) {
			setSelectedDoctorId(doctors[0].doctor_id)
		}
	}, [doctors, selectedDoctorId])

	useEffect(() => {
		if (!selectedDoctorId || !selectedDate) {
			return
		}

		setSelectedSlotId(null)
		dispatch(fetchDoctorSlotsAction({
			doctorId: selectedDoctorId,
			date: selectedDate,
		}))
	}, [dispatch, selectedDate, selectedDoctorId])

	const availableSlots = useMemo(
		() => doctorSlots.filter((slot) => slot.status === 'AVAILABLE'),
		[doctorSlots]
	)

	const selectedPet = useMemo(
		() => pets.find((pet) => pet.id === selectedPetId) ?? null,
		[pets, selectedPetId]
	)

	const selectedDoctor = useMemo(
		() => doctors.find((doctor) => doctor.doctor_id === selectedDoctorId) ?? null,
		[doctors, selectedDoctorId]
	)

	const selectedSlot = useMemo(
		() => availableSlots.find((slot) => slot.id === selectedSlotId) ?? null,
		[availableSlots, selectedSlotId]
	)

	if (!user || isPetsLoading || isDoctorsLoading) {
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
						<section className="appointments-page__panel">
							<h1 className="appointments-page__title">Запись недоступна</h1>
							<p className="appointments-page__subtitle">
								Эта форма предназначена для клиентских профилей. Для управления врачами и
								слотами используйте админ-панель.
							</p>
						</section>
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
					<div className="appointments-page__hero">
						<div>
							<h1 className="appointments-page__title">Запись на прием</h1>
							<p className="appointments-page__subtitle">
								Выберите врача, дату и удобный слот, а затем подтвердите запись.
							</p>
						</div>

						{successMessage && (
							<Alert
								type="success"
								showIcon
								message={successMessage}
								closable
								onClose={() => setSuccessMessage(null)}
							/>
						)}
					</div>

					<div className="appointments-page__grid">
						<AppointmentFilters
							pets={pets}
							doctors={doctors}
							selectedPetId={selectedPetId}
							selectedDoctorId={selectedDoctorId}
							selectedDate={selectedDate}
							visitReason={visitReason}
							onPetChange={setSelectedPetId}
							onDoctorChange={setSelectedDoctorId}
							onDateChange={setSelectedDate}
							onVisitReasonChange={setVisitReason}
						/>

						<div className="appointments-page__content">
							<AppointmentSlots
								slots={availableSlots}
								isLoading={isDoctorSlotsLoading}
								selectedSlotId={selectedSlotId}
								onSelectSlot={setSelectedSlotId}
							/>

							<AppointmentSummary
								selectedPet={selectedPet}
								selectedDoctor={selectedDoctor}
								selectedDate={selectedDate}
								selectedSlot={selectedSlot}
								visitReason={visitReason}
								isSubmitting={isSubmitting}
								onSubmit={async () => {
									if (!user.client_id || !selectedPetId || !selectedSlotId || !visitReason.trim()) {
										return
									}

									setIsSubmitting(true)
									try {
										const resultAction = await dispatch(createAppointmentAction({
											client_id: user.client_id,
											pet_id: selectedPetId,
											slot_id: selectedSlotId,
											visit_reason: visitReason.trim(),
										}))

										if (createAppointmentAction.fulfilled.match(resultAction)) {
											setSuccessMessage('Запись успешно создана. Слот забронирован.')
											setSelectedSlotId(null)
											setVisitReason('')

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
