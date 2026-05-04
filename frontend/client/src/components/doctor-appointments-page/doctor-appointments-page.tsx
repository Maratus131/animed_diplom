import { Navigate } from 'react-router-dom'
import { useEffect, useMemo, useState } from 'react'
import AppFooter from '../app-footer/app-footer'
import AppHeader from '../app-header/app-header'
import ConfirmActionModal from '../confirm-action-modal/confirm-action-modal'
import LoadingSpinner from '../loading-spinner/loading-spinner'
import { APIRoute, AppRoute } from '../../const'
import { useAppDispatch, useAppSelector } from '../../hooks'
import { api } from '../../services/api'
import { fetchDoctorAppointmentsAction } from '../../store/api-actions'
import { getDoctorAppointments, getDoctorAppointmentsLoading, getUserData } from '../../store/selectors'
import type { AppointmentDto } from '../../types/appointment'
import type { AppointmentCardDto, UpdateAppointmentCardPayload } from '../../types/appointment-card'
import { isAdminUser, isDoctorUser } from '../../utils/routing'
import './doctor-appointments-page.css'

type AppointmentCardFormState = {
	complaints: string
	inspection_result: string
	diagnosis: string
	recommendations: string
	treatment: string
	doctor_notes: string
}

function toFormState(card: AppointmentCardDto): AppointmentCardFormState {
	return {
		complaints: card.complaints ?? '',
		inspection_result: card.inspection_result ?? '',
		diagnosis: card.diagnosis ?? '',
		recommendations: card.recommendations ?? '',
		treatment: card.treatment ?? '',
		doctor_notes: card.doctor_notes ?? '',
	}
}

function hasText(value: string) {
	return value.trim().length > 0
}

function DoctorAppointmentsPage() {
	const dispatch = useAppDispatch()
	const user = useAppSelector(getUserData)
	const appointments = useAppSelector(getDoctorAppointments)
	const isAppointmentsLoading = useAppSelector(getDoctorAppointmentsLoading)

	const doctorId = user?.doctor_id ?? null

	const activeAppointments = useMemo(() => {
		return appointments
			.filter((appointment) => appointment.status !== 'COMPLETED' && appointment.status !== 'CANCELLED')
			.sort((a, b) => new Date(a.datetime).getTime() - new Date(b.datetime).getTime())
	}, [appointments])

	const [selectedAppointmentId, setSelectedAppointmentId] = useState<string | null>(null)
	const selectedAppointment = useMemo(
		() => activeAppointments.find((appointment) => appointment.id === selectedAppointmentId) ?? null,
		[activeAppointments, selectedAppointmentId],
	)

	const [card, setCard] = useState<AppointmentCardDto | null>(null)
	const [formState, setFormState] = useState<AppointmentCardFormState | null>(null)
	const [isCardLoading, setIsCardLoading] = useState(false)
	const [isSaving, setIsSaving] = useState(false)
	const [isCompleting, setIsCompleting] = useState(false)
	const [isNoShowLoading, setIsNoShowLoading] = useState(false)
	const [isNoShowConfirmOpen, setIsNoShowConfirmOpen] = useState(false)
	const [errorMessage, setErrorMessage] = useState('')
	const [successMessage, setSuccessMessage] = useState('')

	useEffect(() => {
		if (!doctorId || !isDoctorUser(user) || isAdminUser(user)) {
			return
		}

		dispatch(fetchDoctorAppointmentsAction(doctorId))
	}, [dispatch, doctorId, user])

	useEffect(() => {
		if (!selectedAppointmentId && activeAppointments.length > 0) {
			setSelectedAppointmentId(activeAppointments[0].id)
		}
	}, [activeAppointments, selectedAppointmentId])

	useEffect(() => {
		if (!selectedAppointmentId) {
			setCard(null)
			setFormState(null)
			return
		}

		let isMounted = true

		const loadCard = async () => {
			setIsCardLoading(true)
			setErrorMessage('')
			setSuccessMessage('')

			try {
				const { data } = await api.get<AppointmentCardDto>(`${APIRoute.Appointments}/${selectedAppointmentId}/card`)
				if (!isMounted) {
					return
				}
				setCard(data)
				setFormState(toFormState(data))
			} catch (error) {
				const status = (error as { response?: { status?: number } } | null)?.response?.status
				if (status === 404) {
					try {
						const { data } = await api.post<AppointmentCardDto>(`${APIRoute.Appointments}/${selectedAppointmentId}/card`)
						if (!isMounted) {
							return
						}
						setCard(data)
						setFormState(toFormState(data))
						return
					} catch {
						// ignore, handled below
					}
				}

				if (!isMounted) {
					return
				}
				setCard(null)
				setFormState(null)
				setErrorMessage(error instanceof Error ? error.message : 'Не удалось загрузить карточку приёма.')
			} finally {
				if (isMounted) {
					setIsCardLoading(false)
				}
			}
		}

		void loadCard()

		return () => {
			isMounted = false
		}
	}, [selectedAppointmentId])

	if (!user || isAppointmentsLoading) {
		return <LoadingSpinner />
	}

	if (isAdminUser(user)) {
		return <Navigate to={AppRoute.AdminAppointments} />
	}

	if (!isDoctorUser(user) || !doctorId) {
		return <Navigate to={AppRoute.Profile} />
	}

	const validateBeforeComplete = (state: AppointmentCardFormState | null) => {
		if (!state) {
			return { ok: false, message: 'Карточка приёма не загружена.' }
		}

		const missingLabels: string[] = []
		if (!hasText(state.complaints)) missingLabels.push('Жалобы')
		if (!hasText(state.inspection_result)) missingLabels.push('Результаты осмотра')
		if (!hasText(state.diagnosis)) missingLabels.push('Диагноз')
		if (!hasText(state.recommendations)) missingLabels.push('Рекомендации')
		if (!hasText(state.treatment)) missingLabels.push('Лечение')
		if (!hasText(state.doctor_notes)) missingLabels.push('Заметки врача')

		if (missingLabels.length > 0) {
			return { ok: false, message: `Заполните поля: ${missingLabels.join(', ')}.` }
		}

		return { ok: true, message: '' }
	}

	const formatDateTime = (value: string) => {
		const date = new Date(value)
		return Number.isNaN(date.getTime())
			? value
			: date.toLocaleString('ru-RU', { day: '2-digit', month: '2-digit', year: 'numeric', hour: '2-digit', minute: '2-digit' })
	}

	const appointmentLabel = (appointment: AppointmentDto) => {
		return `${formatDateTime(appointment.datetime)} · ${appointment.pet_name} · ${appointment.visit_reason}`
	}

	return (
		<div className="page doctor-appointments-page">
			<div className="page__container doctor-appointments-page__container">
				<AppHeader />

				<main className="doctor-appointments-page__main">
					<header className="doctor-appointments-page__hero">
						<h1 className="doctor-appointments-page__title">Приёмы</h1>
						<p className="doctor-appointments-page__subtitle">
							Заполняйте карточку приёма и завершайте приём. Если питомец не явился — отметьте «приём не состоялся».
						</p>
					</header>

					<div className="doctor-appointments-page__layout">
						<section className="doctor-appointments-page__list" aria-label="Список приёмов">
							<h2 className="doctor-appointments-page__panel-title">Активные приёмы</h2>
							{activeAppointments.length === 0 ? (
								<p className="doctor-appointments-page__muted">Нет активных приёмов.</p>
							) : (
								<div className="doctor-appointments-page__items">
									{activeAppointments.map((appointment) => {
										const isActive = appointment.id === selectedAppointmentId
										return (
											<button
												key={appointment.id}
												type="button"
												className={`doctor-appointments-page__item${isActive ? ' doctor-appointments-page__item--active' : ''}`}
												onClick={() => setSelectedAppointmentId(appointment.id)}
											>
												<div className="doctor-appointments-page__item-title">
													{formatDateTime(appointment.datetime)}
												</div>
												<div className="doctor-appointments-page__item-meta">
													<span>{appointment.pet_name}</span>
													<span>{appointment.visit_reason}</span>
												</div>
											</button>
										)
									})}
								</div>
							)}
						</section>

						<section className="doctor-appointments-page__card" aria-label="Карточка приёма">
							<h2 className="doctor-appointments-page__panel-title">Карточка приёма</h2>

							{selectedAppointment ? (
								<p className="doctor-appointments-page__muted">
									{appointmentLabel(selectedAppointment)}
								</p>
							) : null}

							{errorMessage ? (
								<p className="doctor-appointments-page__error" role="alert">{errorMessage}</p>
							) : null}
							{successMessage ? (
								<p className="doctor-appointments-page__success" role="status">{successMessage}</p>
							) : null}

							{isCardLoading ? (
								<p className="doctor-appointments-page__muted">Загрузка карточки...</p>
							) : !selectedAppointmentId ? (
								<p className="doctor-appointments-page__muted">Выберите приём слева.</p>
							) : !formState ? (
								<p className="doctor-appointments-page__muted">Карточка не доступна.</p>
							) : (
								<>
									<div className="doctor-appointments-page__grid">
										<label className="app-field-wrapper">
											<span>Причина визита</span>
											<input className="app-field-input" value={card?.appointment_visit_reason ?? ''} disabled />
										</label>

										<label className="app-field-wrapper">
											<span>Питомец</span>
											<input className="app-field-input" value={card?.pet_name ?? ''} disabled />
										</label>

										<label className="app-field-wrapper">
											<span>Порода</span>
											<input className="app-field-input" value={card?.breed_name ?? ''} disabled />
										</label>

										<label className="app-field-wrapper">
											<span>Клиент</span>
											<input
												className="app-field-input"
												value={card ? `${card.client_last_name} ${card.client_first_name}`.trim() : ''}
												disabled
											/>
										</label>

										<label className="app-field-wrapper">
											<span>Телефон</span>
											<input className="app-field-input" value={card?.client_phone_number ?? ''} disabled />
										</label>

										<label className="app-field-wrapper">
											<span>Вес (кг)</span>
											<input className="app-field-input" value={card?.pet_weight != null ? String(card.pet_weight) : ''} disabled />
										</label>

										<label className="app-field-wrapper">
											<span>Стерилизация</span>
											<input
												className="app-field-input"
												value={card?.sterilized == null ? '' : card.sterilized ? 'Да' : 'Нет'}
												disabled
											/>
										</label>

										<label className="app-field-wrapper doctor-appointments-page__field--full">
											<span>Жалобы</span>
											<textarea
												className="app-field-textarea"
												value={formState.complaints}
												onChange={(evt) => setFormState({ ...formState, complaints: evt.target.value })}
												rows={4}
											/>
										</label>

										<label className="app-field-wrapper doctor-appointments-page__field--full">
											<span>Результаты осмотра</span>
											<textarea
												className="app-field-textarea"
												value={formState.inspection_result}
												onChange={(evt) => setFormState({ ...formState, inspection_result: evt.target.value })}
												rows={5}
											/>
										</label>

										<label className="app-field-wrapper doctor-appointments-page__field--full">
											<span>Диагноз</span>
											<textarea
												className="app-field-textarea"
												value={formState.diagnosis}
												onChange={(evt) => setFormState({ ...formState, diagnosis: evt.target.value })}
												rows={3}
											/>
										</label>

										<label className="app-field-wrapper doctor-appointments-page__field--full">
											<span>Рекомендации</span>
											<textarea
												className="app-field-textarea"
												value={formState.recommendations}
												onChange={(evt) => setFormState({ ...formState, recommendations: evt.target.value })}
												rows={4}
											/>
										</label>

										<label className="app-field-wrapper doctor-appointments-page__field--full">
											<span>Лечение</span>
											<textarea
												className="app-field-textarea"
												value={formState.treatment}
												onChange={(evt) => setFormState({ ...formState, treatment: evt.target.value })}
												rows={4}
											/>
										</label>

										<label className="app-field-wrapper doctor-appointments-page__field--full">
											<span>Заметки врача</span>
											<textarea
												className="app-field-textarea"
												value={formState.doctor_notes}
												onChange={(evt) => setFormState({ ...formState, doctor_notes: evt.target.value })}
												rows={4}
											/>
										</label>

										<label className="app-field-wrapper doctor-appointments-page__field--full">
											<span>Сводка (бот)</span>
											<textarea
												className="app-field-textarea"
												value={card?.bot_summary ?? ''}
												disabled
												rows={3}
											/>
										</label>
									</div>

									<div className="doctor-appointments-page__actions">
										<button
											type="button"
											className="doctor-appointments-page__button doctor-appointments-page__button--ghost"
											disabled={isSaving || isCompleting || isNoShowLoading}
											onClick={async () => {
												if (!selectedAppointmentId || !formState) {
													return
												}

												setIsSaving(true)
												setErrorMessage('')
												setSuccessMessage('')
												try {
													const payload: UpdateAppointmentCardPayload = {
														complaints: formState.complaints.trim() ? formState.complaints.trim() : null,
														inspection_result: formState.inspection_result.trim() ? formState.inspection_result.trim() : null,
														diagnosis: formState.diagnosis.trim() ? formState.diagnosis.trim() : null,
														recommendations: formState.recommendations.trim() ? formState.recommendations.trim() : null,
														treatment: formState.treatment.trim() ? formState.treatment.trim() : null,
														doctor_notes: formState.doctor_notes.trim() ? formState.doctor_notes.trim() : null,
													}

													const { data } = await api.put<AppointmentCardDto>(`${APIRoute.Appointments}/${selectedAppointmentId}/card`, payload)
													setCard(data)
													setFormState(toFormState(data))
													setSuccessMessage('Карточка сохранена.')
												} catch (error) {
													setErrorMessage(error instanceof Error ? error.message : 'Не удалось сохранить карточку.')
												} finally {
													setIsSaving(false)
												}
											}}
										>
											{isSaving ? 'Сохранение...' : 'Сохранить карточку'}
										</button>

										<button
											type="button"
											className="doctor-appointments-page__button doctor-appointments-page__button--danger"
											disabled={isSaving || isCompleting || isNoShowLoading}
											onClick={() => setIsNoShowConfirmOpen(true)}
										>
											Приём не состоялся
										</button>

										<button
											type="button"
											className="doctor-appointments-page__button doctor-appointments-page__button--primary"
											disabled={isSaving || isCompleting || isNoShowLoading}
											onClick={async () => {
												if (!selectedAppointmentId) {
													return
												}

												const validation = validateBeforeComplete(formState)
												if (!validation.ok) {
													setErrorMessage(validation.message)
													return
												}

												setIsCompleting(true)
												setErrorMessage('')
												setSuccessMessage('')
												try {
													if (!formState) {
														return
													}

													const payload: UpdateAppointmentCardPayload = {
														complaints: formState.complaints.trim() ? formState.complaints.trim() : null,
														inspection_result: formState.inspection_result.trim() ? formState.inspection_result.trim() : null,
														diagnosis: formState.diagnosis.trim() ? formState.diagnosis.trim() : null,
														recommendations: formState.recommendations.trim() ? formState.recommendations.trim() : null,
														treatment: formState.treatment.trim() ? formState.treatment.trim() : null,
														doctor_notes: formState.doctor_notes.trim() ? formState.doctor_notes.trim() : null,
													}

													await api.put<AppointmentCardDto>(`${APIRoute.Appointments}/${selectedAppointmentId}/card`, payload)
													await api.put(`${APIRoute.Appointments}/${selectedAppointmentId}/complete`)
													setSuccessMessage('Приём завершён.')

													await dispatch(fetchDoctorAppointmentsAction(doctorId))
												} catch (error) {
													setErrorMessage(error instanceof Error ? error.message : 'Не удалось завершить приём.')
												} finally {
													setIsCompleting(false)
												}
											}}
										>
											{isCompleting ? 'Завершение...' : 'Приём завершён'}
										</button>
									</div>
								</>
							)}
						</section>
					</div>
				</main>

				<AppFooter />

				<ConfirmActionModal
					open={isNoShowConfirmOpen}
					onOpenChange={setIsNoShowConfirmOpen}
					title="Приём не состоялся?"
					description="Вы уверены, что питомец не явился на приём? Приём будет помечен как отменённый."
					confirmText="Отменить"
					cancelText="Назад"
					isLoading={isNoShowLoading}
					onConfirm={async () => {
						if (!selectedAppointmentId) {
							return
						}

						setIsNoShowLoading(true)
						setErrorMessage('')
						setSuccessMessage('')
						try {
							await api.put(`${APIRoute.Appointments}/${selectedAppointmentId}/no-show`)
							setIsNoShowConfirmOpen(false)
							setSuccessMessage('Приём помечен как не состоявшийся.')
							await dispatch(fetchDoctorAppointmentsAction(doctorId))
						} catch (error) {
							setErrorMessage(error instanceof Error ? error.message : 'Не удалось отметить приём как не состоявшийся.')
						} finally {
							setIsNoShowLoading(false)
						}
					}}
				/>
			</div>
		</div>
	)
}

export default DoctorAppointmentsPage

