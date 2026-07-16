import { DatePicker, Pagination } from 'antd'
import dayjs, { type Dayjs } from 'dayjs'
import { Navigate } from 'react-router-dom'
import { useEffect, useMemo, useState, type ReactNode } from 'react'
import AppFooter from '../app-footer/app-footer'
import AppHeader from '../app-header/app-header'
import ConfirmActionModal from '../confirm-action-modal/confirm-action-modal'
import LoadingSpinner from '../loading-spinner/loading-spinner'
import PetMedicalCard from '../pet-medical-card/pet-medical-card'
import { AppRoute } from '../../const'
import { useAppDispatch, useAppSelector } from '../../hooks'
import { fetchDoctorAppointmentsAction } from '../../store/api-actions/appointments'
import {
	completeAppointmentAction,
	createAppointmentCardAction,
	fetchAppointmentCardAction,
	markNoShowAppointmentAction,
	updateAppointmentCardAction,
} from '../../store/api-actions/appointment-card'
import { fetchPetMedicalCardAction } from '../../store/api-actions/pet-medical-card'
import { getDoctorAppointments, getDoctorAppointmentsLoading, getUserData } from '../../store/selectors'
import type { AppointmentDto } from '../../types/appointment'
import type { AppointmentCardDto, UpdateAppointmentCardPayload } from '../../types/appointment-card'
import type { PetMedicalCardDto } from '../../types/pet-medical-card'
import { isAdminUser, isDoctorUser } from '../../utils/routing'
import './doctor-appointments-page.css'

type AppointmentCardFormState = {
	complaints: string
	inspection_result: string
	diagnosis: string
	recommendations: string
	treatment: string
	doctor_notes: string
	vaccine_name: string
}

const FINAL_STATUSES = ['COMPLETED', 'CANCELLED', 'NO_SHOW']
const HIDDEN_STATUSES = ['CANCELLED']

function toFormState(card: AppointmentCardDto): AppointmentCardFormState {
	return {
		complaints: card.complaints ?? '',
		inspection_result: card.inspection_result ?? '',
		diagnosis: card.diagnosis ?? '',
		recommendations: card.recommendations ?? '',
		treatment: card.treatment ?? '',
		doctor_notes: card.doctor_notes ?? '',
		vaccine_name: card.vaccine_name ?? '',
	}
}

function hasText(value?: string | null) {
	return Boolean(value?.trim())
}

function isVaccinationService(serviceName?: string | null) {
	if (!serviceName) {
		return false
	}

	const normalizedServiceName = serviceName.trim().toLowerCase()
	return normalizedServiceName.includes('вакцин') || normalizedServiceName.includes('привив')
}

function isEditableAppointment(appointment: AppointmentDto | null) {
	return Boolean(appointment && !FINAL_STATUSES.includes(appointment.status))
}

function getStatusLabel(status: string) {
	if (status === 'COMPLETED') {
		return 'Завершен'
	}
	if (status === 'NO_SHOW') {
		return 'Пациент не явился'
	}
	if (status === 'CANCELLED') {
		return 'Отменен'
	}
	if (status === 'CONFIRMED') {
		return 'Подтвержден'
	}
	return 'Новый'
}

function formatDateTime(value: string) {
	const date = new Date(value)
	return Number.isNaN(date.getTime())
		? value
		: date.toLocaleString('ru-RU', { day: '2-digit', month: '2-digit', year: 'numeric', hour: '2-digit', minute: '2-digit' })
}

function formatTime(value: string) {
	const date = new Date(value)
	return Number.isNaN(date.getTime())
		? value
		: date.toLocaleTimeString('ru-RU', { hour: '2-digit', minute: '2-digit' })
}

function getDateKey(value: string) {
	return dayjs(value).format('YYYY-MM-DD')
}

function DoctorAppointmentsPage() {
	const dispatch = useAppDispatch()
	const user = useAppSelector(getUserData)
	const appointments = useAppSelector(getDoctorAppointments)
	const isAppointmentsLoading = useAppSelector(getDoctorAppointmentsLoading)

	const doctorId = user?.doctor_id ?? null

	const sortedAppointments = useMemo(() => {
		return [...appointments]
			.filter((appointment) => !HIDDEN_STATUSES.includes(appointment.status))
			.sort((left, right) => new Date(left.datetime).getTime() - new Date(right.datetime).getTime())
	}, [appointments])

	const appointmentDatesSet = useMemo(
		() => new Set(sortedAppointments.map((appointment) => getDateKey(appointment.datetime))),
		[sortedAppointments],
	)

	const [selectedDate, setSelectedDate] = useState('')
	const [appointmentsPage, setAppointmentsPage] = useState(1)
	const appointmentsPerPage = 4
	const selectedDateAppointments = useMemo(
		() => sortedAppointments.filter((appointment) => getDateKey(appointment.datetime) === selectedDate),
		[selectedDate, sortedAppointments],
	)
	const selectedDateAppointmentsTotalPages = Math.ceil(selectedDateAppointments.length / appointmentsPerPage)
	const selectedDateAppointmentsLastIndex = appointmentsPage * appointmentsPerPage
	const selectedDateAppointmentsFirstIndex = selectedDateAppointmentsLastIndex - appointmentsPerPage
	const currentDateAppointments = selectedDateAppointments.slice(
		selectedDateAppointmentsFirstIndex,
		selectedDateAppointmentsLastIndex,
	)

	const [selectedAppointmentId, setSelectedAppointmentId] = useState<string | null>(null)
	const selectedAppointment = useMemo(
		() => sortedAppointments.find((appointment) => appointment.id === selectedAppointmentId) ?? null,
		[sortedAppointments, selectedAppointmentId],
	)
	const isSelectedAppointmentEditable = isEditableAppointment(selectedAppointment)

	const activeAppointmentsCount = useMemo(
		() => sortedAppointments.filter((appointment) => isEditableAppointment(appointment)).length,
		[sortedAppointments],
	)

	const [card, setCard] = useState<AppointmentCardDto | null>(null)
	const [formState, setFormState] = useState<AppointmentCardFormState | null>(null)
	const [medicalCard, setMedicalCard] = useState<PetMedicalCardDto | null>(null)
	const [isCardLoading, setIsCardLoading] = useState(false)
	const [isMedicalCardLoading, setIsMedicalCardLoading] = useState(false)
	const [isSaving, setIsSaving] = useState(false)
	const [isCompleting, setIsCompleting] = useState(false)
	const [isNoShowLoading, setIsNoShowLoading] = useState(false)
	const [isNoShowConfirmOpen, setIsNoShowConfirmOpen] = useState(false)
	const [errorMessage, setErrorMessage] = useState('')
	const [successMessage, setSuccessMessage] = useState('')

	const isVaccinationAppointment = isVaccinationService(card?.service_name ?? selectedAppointment?.service_name)

	useEffect(() => {
		if (!doctorId || !isDoctorUser(user) || isAdminUser(user)) {
			return
		}

		dispatch(fetchDoctorAppointmentsAction(doctorId))
	}, [dispatch, doctorId, user])

	useEffect(() => {
		if (sortedAppointments.length === 0) {
			setSelectedDate('')
			return
		}

		if (selectedDate && appointmentDatesSet.has(selectedDate)) {
			return
		}

		const today = dayjs().format('YYYY-MM-DD')
		setSelectedDate(appointmentDatesSet.has(today) ? today : getDateKey(sortedAppointments[0].datetime))
	}, [appointmentDatesSet, selectedDate, sortedAppointments])

	useEffect(() => {
		if (selectedDateAppointments.length === 0) {
			setSelectedAppointmentId(null)
			return
		}

		if (selectedAppointmentId && selectedDateAppointments.some((appointment) => appointment.id === selectedAppointmentId)) {
			return
		}

		const firstActive = selectedDateAppointments.find((appointment) => isEditableAppointment(appointment))
		setSelectedAppointmentId(firstActive?.id ?? selectedDateAppointments[0].id)
	}, [selectedAppointmentId, selectedDateAppointments])

	useEffect(() => {
		setAppointmentsPage(1)
	}, [selectedDate])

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
				const resultAction = await dispatch(fetchAppointmentCardAction({ appointmentId: selectedAppointmentId }))
				if (!fetchAppointmentCardAction.fulfilled.match(resultAction)) {
					const status = resultAction.payload?.status
					if (status === 404 && isSelectedAppointmentEditable) {
						const createResult = await dispatch(createAppointmentCardAction({ appointmentId: selectedAppointmentId }))
						if (!createAppointmentCardAction.fulfilled.match(createResult)) {
							throw new Error(createResult.payload ?? 'Не удалось создать карточку приема.')
						}

						if (!isMounted) {
							return
						}

						setCard(createResult.payload)
						setFormState(toFormState(createResult.payload))
						return
					}

					if (status === 404) {
						if (!isMounted) {
							return
						}
						setCard(null)
						setFormState(null)
						return
					}

					throw new Error(resultAction.payload?.message ?? 'Не удалось загрузить карточку приема.')
				}

				if (!isMounted) {
					return
				}

				setCard(resultAction.payload)
				setFormState(toFormState(resultAction.payload))
			} catch (error) {
				if (!isMounted) {
					return
				}

				setCard(null)
				setFormState(null)
				setErrorMessage(error instanceof Error ? error.message : 'Не удалось загрузить карточку приема.')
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
	}, [dispatch, isSelectedAppointmentEditable, selectedAppointmentId])

	useEffect(() => {
		if (!selectedAppointment?.pet_id) {
			setMedicalCard(null)
			return
		}

		let isMounted = true
		setIsMedicalCardLoading(true)

		dispatch(fetchPetMedicalCardAction({ petId: selectedAppointment.pet_id }))
			.then((resultAction) => {
				if (!isMounted) {
					return
				}

				if (fetchPetMedicalCardAction.fulfilled.match(resultAction)) {
					setMedicalCard(resultAction.payload)
				} else {
					setMedicalCard(null)
				}
			})
			.finally(() => {
				if (isMounted) {
					setIsMedicalCardLoading(false)
				}
			})

		return () => {
			isMounted = false
		}
	}, [dispatch, selectedAppointment?.pet_id])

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
			return { ok: false, message: 'Карточка приема не загружена.' }
		}

		const missingLabels: string[] = []
		if (!hasText(state.inspection_result)) missingLabels.push('Результат осмотра')
		if (!hasText(state.recommendations)) missingLabels.push('Рекомендации')
		if (!hasText(state.doctor_notes)) missingLabels.push('Заметки врача')

		if (isVaccinationAppointment) {
			if (!hasText(state.vaccine_name)) missingLabels.push('Название вакцины')
		} else {
			if (!hasText(state.complaints)) missingLabels.push('Жалобы')
			if (!hasText(state.diagnosis)) missingLabels.push('Диагноз')
			if (!hasText(state.treatment)) missingLabels.push('Лечение')
		}

		if (missingLabels.length > 0) {
			return { ok: false, message: `Заполните поля: ${missingLabels.join(', ')}.` }
		}

		return { ok: true, message: '' }
	}

	const appointmentLabel = (appointment: AppointmentDto) => {
		return `${formatDateTime(appointment.datetime)} · ${appointment.pet_name} · ${appointment.visit_reason}`
	}

	const buildPayload = (state: AppointmentCardFormState): UpdateAppointmentCardPayload => {
		const payload: UpdateAppointmentCardPayload = {
			inspection_result: state.inspection_result.trim() ? state.inspection_result.trim() : null,
			recommendations: state.recommendations.trim() ? state.recommendations.trim() : null,
			doctor_notes: state.doctor_notes.trim() ? state.doctor_notes.trim() : null,
		}

		if (isVaccinationAppointment) {
			return {
				...payload,
				complaints: null,
				diagnosis: null,
				treatment: null,
				vaccine_name: state.vaccine_name.trim() ? state.vaccine_name.trim() : null,
			}
		}

		return {
			...payload,
			complaints: state.complaints.trim() ? state.complaints.trim() : null,
			diagnosis: state.diagnosis.trim() ? state.diagnosis.trim() : null,
			treatment: state.treatment.trim() ? state.treatment.trim() : null,
			vaccine_name: null,
		}
	}

	const handleSaveCard = async () => {
		if (!selectedAppointmentId || !formState) {
			return null
		}

		const resultAction = await dispatch(updateAppointmentCardAction({
			appointmentId: selectedAppointmentId,
			payload: buildPayload(formState),
		}))
		if (!updateAppointmentCardAction.fulfilled.match(resultAction)) {
			throw new Error(resultAction.payload ?? 'Не удалось сохранить карточку.')
		}

		setCard(resultAction.payload)
		setFormState(toFormState(resultAction.payload))
		return resultAction.payload
	}

	const reloadSelectedPetMedicalCard = async () => {
		if (!selectedAppointment?.pet_id) {
			return
		}

		const medicalCardResult = await dispatch(fetchPetMedicalCardAction({ petId: selectedAppointment.pet_id }))
		if (fetchPetMedicalCardAction.fulfilled.match(medicalCardResult)) {
			setMedicalCard(medicalCardResult.payload)
		}
	}

	const renderTextAreaField = (
		label: string,
		field: keyof AppointmentCardFormState,
		rows = 4,
	) => {
		if (!formState) {
			return null
		}

		return (
			<label className="app-field-wrapper doctor-appointments-page__field--full">
				<span>{label}</span>
				<textarea
					className="app-field-textarea"
					value={formState[field]}
					onChange={(evt) => setFormState({ ...formState, [field]: evt.target.value })}
					rows={rows}
					disabled={!isSelectedAppointmentEditable}
				/>
			</label>
		)
	}

	const renderCalendarCell = (current: Dayjs, info: { originNode: ReactNode; type: string }) => {
		if (info.type !== 'date') {
			return info.originNode
		}

		if (!appointmentDatesSet.has(current.format('YYYY-MM-DD'))) {
			return info.originNode
		}

		return (
			<div className="doctor-appointments-page__calendar-cell">
				{info.originNode}
				<span className="doctor-appointments-page__calendar-dot" />
			</div>
		)
	}

	return (
		<div className="page doctor-appointments-page">
			<div className="page__container doctor-appointments-page__container">
				<AppHeader />

				<main className="doctor-appointments-page__main">
					<header className="doctor-appointments-page__hero">
						<div>
							<p className="doctor-appointments-page__eyebrow">Рабочее место врача</p>
							<h1 className="doctor-appointments-page__title">Приемы и медицинская карта</h1>
							<p className="doctor-appointments-page__subtitle">
								Выберите дату приема, заполните карточку осмотра и проверьте медицинскую историю питомца перед завершением визита.
							</p>
						</div>
						<div className="doctor-appointments-page__hero-stat">
							<span>{activeAppointmentsCount}</span>
							<small>активных приемов</small>
						</div>
					</header>

					<div className="doctor-appointments-page__layout">
						<section className="doctor-appointments-page__list" aria-label="Календарь приемов">
							<h2 className="doctor-appointments-page__panel-title">Календарь приемов</h2>
							<DatePicker
								value={selectedDate ? dayjs(selectedDate, 'YYYY-MM-DD') : null}
								onChange={(date) => setSelectedDate(date ? date.format('YYYY-MM-DD') : '')}
								format="DD.MM.YYYY"
								className="doctor-appointments-page__date-picker app-field-date"
								popupClassName="doctor-appointments-page__calendar-popup"
								allowClear={false}
								cellRender={renderCalendarCell}
							/>

							<div className="doctor-appointments-page__day">
								<h3 className="doctor-appointments-page__day-title">
									{selectedDate ? dayjs(selectedDate).format('DD.MM.YYYY') : 'Дата не выбрана'}
								</h3>
								{selectedDateAppointments.length === 0 ? (
									<p className="doctor-appointments-page__muted">На выбранную дату приемов нет.</p>
								) : (
									<div className="doctor-appointments-page__items">
										{currentDateAppointments.map((appointment) => {
											const isActive = appointment.id === selectedAppointmentId

											return (
												<button
													key={appointment.id}
													type="button"
													className={`doctor-appointments-page__item${isActive ? ' doctor-appointments-page__item--active' : ''}`}
													onClick={() => setSelectedAppointmentId(appointment.id)}
												>
													<div className="doctor-appointments-page__item-head">
														<span className="doctor-appointments-page__item-title">
															{formatTime(appointment.datetime)}
														</span>
														<span className={`doctor-appointments-page__status doctor-appointments-page__status--${appointment.status.toLowerCase()}`}>
															{getStatusLabel(appointment.status)}
														</span>
													</div>
													<div className="doctor-appointments-page__item-meta">
														<span>{appointment.pet_name}</span>
														<span>{appointment.service_name ?? 'Услуга не указана'}</span>
													</div>
												</button>
											)
										})}
									</div>
								)}

								{selectedDateAppointmentsTotalPages > 1 ? (
									<div className="doctor-appointments-page__pagination">
										<Pagination
											current={appointmentsPage}
											total={selectedDateAppointments.length}
											pageSize={appointmentsPerPage}
											onChange={setAppointmentsPage}
											showSizeChanger={false}
										/>
									</div>
								) : null}
							</div>
						</section>

						<div className="doctor-appointments-page__workspace">
							<section className="doctor-appointments-page__card" aria-label="Карточка приема">
								<div className="doctor-appointments-page__card-head">
									<div>
										<h2 className="doctor-appointments-page__panel-title">
											{isVaccinationAppointment ? 'Карточка вакцинации' : 'Карточка приема'}
										</h2>
										{selectedAppointment ? (
											<p className="doctor-appointments-page__muted">
												{appointmentLabel(selectedAppointment)}
											</p>
										) : null}
									</div>
									{selectedAppointment ? (
										<span className={`doctor-appointments-page__status doctor-appointments-page__status--${selectedAppointment.status.toLowerCase()}`}>
											{getStatusLabel(selectedAppointment.status)}
										</span>
									) : null}
								</div>

								{errorMessage ? (
									<p className="doctor-appointments-page__error" role="alert">{errorMessage}</p>
								) : null}
								{successMessage ? (
									<p className="doctor-appointments-page__success" role="status">{successMessage}</p>
								) : null}

								{isCardLoading ? (
									<p className="doctor-appointments-page__muted">Загрузка карточки...</p>
								) : !selectedAppointmentId ? (
									<p className="doctor-appointments-page__muted">Выберите прием в календаре.</p>
								) : !formState ? (
									<p className="doctor-appointments-page__muted">Карточка приема пока недоступна.</p>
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
												<span>Услуга</span>
												<input className="app-field-input" value={card?.service_name ?? ''} disabled />
											</label>

											<label className="app-field-wrapper">
												<span>Вес, кг</span>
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

											{isVaccinationAppointment ? (
												<>
													{renderTextAreaField('Результат осмотра', 'inspection_result', 5)}
													{renderTextAreaField('Рекомендации', 'recommendations', 4)}
													<label className="app-field-wrapper doctor-appointments-page__field--full">
														<span>Название вакцины</span>
														<input
															className="app-field-input"
															value={formState.vaccine_name}
															onChange={(evt) => setFormState({ ...formState, vaccine_name: evt.target.value })}
															placeholder="Например: Nobivac DHPPi"
															disabled={!isSelectedAppointmentEditable}
														/>
													</label>
													{renderTextAreaField('Заметки врача', 'doctor_notes', 4)}
												</>
											) : (
												<>
													{renderTextAreaField('Жалобы', 'complaints', 4)}
													{renderTextAreaField('Результат осмотра', 'inspection_result', 5)}
													{renderTextAreaField('Диагноз', 'diagnosis', 3)}
													{renderTextAreaField('Рекомендации', 'recommendations', 4)}
													{renderTextAreaField('Лечение', 'treatment', 4)}
													{renderTextAreaField('Заметки врача', 'doctor_notes', 4)}
												</>
											)}

											{hasText(card?.bot_summary) ? (
												<label className="app-field-wrapper doctor-appointments-page__field--full">
													<span>Сводка чат-бота</span>
													<textarea className="app-field-textarea" value={card?.bot_summary ?? ''} disabled rows={3} />
												</label>
											) : null}
										</div>

										{isSelectedAppointmentEditable ? (
											<div className="doctor-appointments-page__actions">
												<button
													type="button"
													className="doctor-appointments-page__button doctor-appointments-page__button--ghost"
													disabled={isSaving || isCompleting || isNoShowLoading}
													onClick={async () => {
														setIsSaving(true)
														setErrorMessage('')
														setSuccessMessage('')

														try {
															await handleSaveCard()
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
													Пациент не явился
												</button>

												<button
													type="button"
													className="doctor-appointments-page__button doctor-appointments-page__button--primary"
													disabled={isSaving || isCompleting || isNoShowLoading}
													onClick={async () => {
														if (!selectedAppointmentId || !formState) {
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
															await handleSaveCard()

															const completeResult = await dispatch(completeAppointmentAction({ appointmentId: selectedAppointmentId }))
															if (!completeAppointmentAction.fulfilled.match(completeResult)) {
																throw new Error(completeResult.payload ?? 'Не удалось завершить прием.')
															}

															setSuccessMessage('Прием завершен.')
															await dispatch(fetchDoctorAppointmentsAction(doctorId))
															await reloadSelectedPetMedicalCard()
														} catch (error) {
															setErrorMessage(error instanceof Error ? error.message : 'Не удалось завершить прием.')
														} finally {
															setIsCompleting(false)
														}
													}}
												>
													{isCompleting ? 'Завершение...' : 'Завершить прием'}
												</button>
											</div>
										) : null}
									</>
								)}
							</section>

							<section className="doctor-appointments-page__medical-card" aria-label="Медицинская карта питомца">
								{medicalCard ? (
									<PetMedicalCard
										visits={medicalCard.visits}
										vaccinations={medicalCard.vaccinations}
										isLoading={isMedicalCardLoading}
									/>
								) : (
									<div className="doctor-appointments-page__medical-card-empty">
										<h2>Медицинская карта</h2>
										<p>{isMedicalCardLoading ? 'Загрузка медицинской карты...' : 'Выберите прием, чтобы открыть медицинскую карту питомца.'}</p>
									</div>
								)}
							</section>
						</div>
					</div>
				</main>

				<AppFooter />

				<ConfirmActionModal
					open={isNoShowConfirmOpen}
					onOpenChange={setIsNoShowConfirmOpen}
					title="Пациент не явился?"
					description="Подтвердите, если питомец не пришел на прием. Запись останется в истории со статусом неявки."
					confirmText="Подтвердить"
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
							const resultAction = await dispatch(markNoShowAppointmentAction({ appointmentId: selectedAppointmentId }))
							if (!markNoShowAppointmentAction.fulfilled.match(resultAction)) {
								throw new Error(resultAction.payload ?? 'Не удалось отметить неявку.')
							}

							setIsNoShowConfirmOpen(false)
							setSuccessMessage('Прием отмечен как неявка.')
							await dispatch(fetchDoctorAppointmentsAction(doctorId))
						} catch (error) {
							setErrorMessage(error instanceof Error ? error.message : 'Не удалось отметить неявку.')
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
