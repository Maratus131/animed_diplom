import { Navigate } from 'react-router-dom'
import { useEffect, useMemo, useState } from 'react'
import AppFooter from '../../components/app-footer/app-footer'
import AppHeader from '../../components/app-header/app-header'
import LoadingSpinner from '../../components/loading-spinner/loading-spinner'
import { AppRoute } from '../../const'
import { useAppDispatch, useAppSelector } from '../../hooks'
import { fetchClientAppointmentsAction, fetchClientInfoAction, fetchDoctorAppointmentsAction, fetchPetsInfoAction, updateClientAction } from '../../store/api-action'
import { getClientAppointments, getClientAppointmentsLoading, getDoctorAppointments, getDoctorAppointmentsLoading, getPetsInfo, getPetsInfoLoading, getUserData } from '../../store/selectors'
import EditProfileModal from '../../components/edit-profile-modal/edit-profile-modal'
import { EditClientFormData } from '../../types/edit-info'
import { isAdminUser } from '../../utils/routing'
import './profile-page.css'

const ROLE_LABELS: Record<string, string> = {
	Client: 'Клиент',
	Doctor: 'Врач',
}

function formatRoles(roles: string[]): string {
	return roles.map((role) => ROLE_LABELS[role] ?? role).join(', ')
}

const DASH = '—'

function valueOrDash(value: string | null | undefined): string {
	if (value === null || value === undefined) {
		return DASH
	}

	const trimmedValue = value.trim()
	return trimmedValue.length > 0 ? trimmedValue : DASH
}

function ProfilePage() {
	const dispatch = useAppDispatch()
	const user = useAppSelector(getUserData)
	const pets = useAppSelector(getPetsInfo)
	const isPetsLoading = useAppSelector(getPetsInfoLoading)
	const doctorAppointments = useAppSelector(getDoctorAppointments)
	const isDoctorAppointmentsLoading = useAppSelector(getDoctorAppointmentsLoading)
	const clientAppointments = useAppSelector(getClientAppointments)
	const isClientAppointmentsLoading = useAppSelector(getClientAppointmentsLoading)
	const clientProfile = useAppSelector((state) => state.clientInfo)
	const isLoadingProfile = useAppSelector((state) => state.isClientInfoLoading)

	const [isEditOpen, setIsEditOpen] = useState(false)
	const isDoctor = user?.roles.includes('Doctor') ?? false
	const canEditClientProfile = Boolean(user?.client_id)
	const doctorId = user?.doctor_id ?? null

	const upcomingDoctorAppointments = useMemo(() => {
		if (!isDoctor) {
			return []
		}

		const now = Date.now()
		return doctorAppointments
			.filter((appointment) => {
				if (appointment.status !== 'NEW' && appointment.status !== 'CONFIRMED') {
					return false
				}

				const date = new Date(appointment.datetime)
				return !Number.isNaN(date.getTime()) && date.getTime() >= now
			})
			.sort((a, b) => new Date(a.datetime).getTime() - new Date(b.datetime).getTime())
	}, [doctorAppointments, isDoctor])

	const doctorPetsCount = useMemo(() => {
		const unique = new Set<string>()
		upcomingDoctorAppointments.forEach((appointment) => unique.add(appointment.pet_id))
		return unique.size
	}, [upcomingDoctorAppointments])

	const doctorAppointmentsCount = isDoctorAppointmentsLoading ? DASH : String(upcomingDoctorAppointments.length)

	const upcomingClientAppointments = useMemo(() => {
		if (isDoctor) {
			return []
		}

		const now = Date.now()
		return clientAppointments
			.filter((appointment) => {
				if (appointment.status !== 'NEW' && appointment.status !== 'CONFIRMED') {
					return false
				}

				const date = new Date(appointment.datetime)
				return !Number.isNaN(date.getTime()) && date.getTime() >= now
			})
			.sort((a, b) => new Date(a.datetime).getTime() - new Date(b.datetime).getTime())
	}, [clientAppointments, isDoctor])

	const upcomingClientAppointmentsByPet = useMemo(() => {
		const grouped = new Map<string, { pet_id: string; pet_name: string; items: typeof upcomingClientAppointments }>()

		upcomingClientAppointments.forEach((appointment) => {
			const existing = grouped.get(appointment.pet_id)
			if (existing) {
				existing.items.push(appointment)
				return
			}

			grouped.set(appointment.pet_id, {
				pet_id: appointment.pet_id,
				pet_name: appointment.pet_name,
				items: [appointment],
			})
		})

		return Array.from(grouped.values())
	}, [upcomingClientAppointments])

	const clientAppointmentsCount = isClientAppointmentsLoading ? DASH : String(upcomingClientAppointments.length)

	useEffect(() => {
		const clientId = user?.client_id
		if (!clientId || clientProfile?.id === clientId || isLoadingProfile) {
			return
		}

		dispatch(fetchClientInfoAction(clientId))
	}, [clientProfile?.id, dispatch, isLoadingProfile, user?.client_id])

	useEffect(() => {
		const clientId = user?.client_id
		if (!clientId) {
			return
		}

		dispatch(fetchPetsInfoAction(clientId))
	}, [dispatch, user?.client_id])

	useEffect(() => {
		const clientId = user?.client_id
		if (!clientId || isDoctor) {
			return
		}

		dispatch(fetchClientAppointmentsAction(clientId))
	}, [dispatch, isDoctor, user?.client_id])

	useEffect(() => {
		if (!isDoctor || !doctorId) {
			return
		}

		dispatch(fetchDoctorAppointmentsAction(doctorId))
	}, [dispatch, doctorId, isDoctor])

	if (!user || (canEditClientProfile && isLoadingProfile)) {
		return <LoadingSpinner />
	}

	if (isAdminUser(user)) {
		return <Navigate to={AppRoute.AdminAppointments} />
	}

	const firstName = valueOrDash(clientProfile?.first_name)
	const lastName = valueOrDash(clientProfile?.last_name)
	const email = valueOrDash(clientProfile?.email)
	const login = valueOrDash(clientProfile?.login)
	const phone = valueOrDash(clientProfile?.phone_number)

	const fullNameParts = [lastName, firstName].filter((part) => part !== DASH)
	const fullName = fullNameParts.length > 0 ? fullNameParts.join(' ') : DASH
	const rolesText = formatRoles(user.roles)
	const petsCount = isPetsLoading ? DASH : String(pets.length)

	const handleEditSubmit = async (formData: EditClientFormData) => {
		const clientId = user?.client_id
		if (!clientId) {
			return
		}

		const resultAction = await dispatch(updateClientAction({
			clientId,
			payload: formData,
		}))

		if (updateClientAction.fulfilled.match(resultAction)) {
			setIsEditOpen(false)
		}
	}

	return (
		<div className="page profile-page">
			<div className="page__container profile-page__container">
				<AppHeader />

				<main className="profile-page__main" aria-label="Профиль пользователя">
					<div className="profile-page__toolbar">
						<h1 className="profile-page__title">{isDoctor ? 'Профиль врача' : 'Мой профиль'}</h1>

						{canEditClientProfile && (
							<button
								className="profile-page__edit-button"
								type="button"
								onClick={() => setIsEditOpen(true)}
							>
								<svg
									className="profile-page__edit-icon"
									xmlns="http://www.w3.org/2000/svg"
									width="24"
									height="24"
									viewBox="0 0 24 24"
									fill="none"
									aria-hidden="true"
								>
									<path
										d="M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4 12.5-12.5Z"
										stroke="currentColor"
										strokeWidth="2"
										strokeLinecap="round"
										strokeLinejoin="round"
									/>
								</svg>
								<span>Редактировать</span>
							</button>
						)}
					</div>

					<div className="profile-page__grid">
						<div className="profile-page__left">
							<section className="profile-card" aria-label="Карточка профиля">
								<div className="profile-card__avatar" aria-hidden="true">
									<div className="profile-card__avatar-inner">
										<svg
											className="profile-card__avatar-icon"
											viewBox="0 0 24 24"
											fill="none"
											xmlns="http://www.w3.org/2000/svg"
										>
											<path d="M12 10a4 4 0 1 0 0-8 4 4 0 0 0 0 8Z" />
											<path d="M5 19a7 7 0 0 1 14 0" />
										</svg>
									</div>
								</div>

								<div className="profile-card__name">{fullName}</div>
								<div className="profile-card__email">{login}</div>

								<div className="profile-card__status">
									<span className="profile-card__status-dot" aria-hidden="true" />
									<span className="profile-card__status-text">{valueOrDash(rolesText)}</span>
								</div>
							</section>

							<section className="account-info" aria-label="Информация об аккаунте">
								<h2 className="account-info__title">Информация об аккаунте</h2>

								<div className="account-info__row">
									<div className="account-info__label">
										{isDoctor ? 'Количество питомцев клиентов' : 'Количество питомцев'}
									</div>
									<div className="account-info__value">{isDoctor ? String(doctorPetsCount) : petsCount}</div>
								</div>

								<div className="account-info__row">
									<div className="account-info__label">
										{isDoctor ? 'Количество приемов врача' : 'Количество приемов'}
									</div>
									<div className="account-info__value">{isDoctor ? doctorAppointmentsCount : clientAppointmentsCount}</div>
								</div>
							</section>
						</div>

						<div className="profile-page__right">
							<section className="base-info" aria-label="Базовая информация">
								<h2 className="base-info__title">
									{isDoctor ? 'Профессиональный профиль' : 'Базовая информация'}
								</h2>

								<div className="base-info__fields">
									<div className="info-field">
										<div className="info-field__icon" aria-hidden="true">
											<svg viewBox="0 0 24 24" fill="none">
												<path d="M12 10a4 4 0 1 0 0-8 4 4 0 0 0 0 8Z" />
												<path d="M5 19a7 7 0 0 1 14 0" />
											</svg>
										</div>
										<div className="info-field__meta">
											<div className="info-field__label">Имя</div>
											<div className="info-field__value">{firstName}</div>
										</div>
									</div>

									<div className="info-field">
										<div className="info-field__icon" aria-hidden="true">
											<svg viewBox="0 0 24 24" fill="none">
												<path d="M12 10a4 4 0 1 0 0-8 4 4 0 0 0 0 8Z" />
												<path d="M5 19a7 7 0 0 1 14 0" />
											</svg>
										</div>
										<div className="info-field__meta">
											<div className="info-field__label">Фамилия</div>
											<div className="info-field__value">{lastName}</div>
										</div>
									</div>

									<div className="info-field">
										<div className="info-field__icon" aria-hidden="true">
											<svg viewBox="0 0 24 24" fill="none">
												<rect x="3" y="5" width="18" height="14" rx="3" />
												<path d="M4.5 7.5L12 13l7.5-5.5" />
											</svg>
										</div>
										<div className="info-field__meta">
											<div className="info-field__label">Email</div>
											<div className="info-field__value">{email}</div>
										</div>
									</div>

									<div className="info-field">
										<div className="info-field__icon" aria-hidden="true">
											<svg viewBox="0 0 24 24" fill="none" aria-hidden="true">
												<path
													d="M22 16.92v3a2 2 0 0 1-2.18 2A19.86 19.86 0 0 1 3 5.18 2 2 0 0 1 5.11 3h3a2 2 0 0 1 2 1.72c.12.86.31 1.7.57 2.5a2 2 0 0 1-.45 2.11L9.09 10.91a16 16 0 0 0 4 4l1.58-1.14a2 2 0 0 1 2.11-.45c.8.26 1.64.45 2.5.57A2 2 0 0 1 22 16.92Z"
													stroke="currentColor"
													strokeWidth="2"
													strokeLinecap="round"
													strokeLinejoin="round"
												/>
											</svg>
										</div>
										<div className="info-field__meta">
											<div className="info-field__label">Номер телефона</div>
											<div className="info-field__value">{phone}</div>
										</div>
									</div>
								</div>
							</section>

							{!isDoctor && (
								<section
									className="base-info profile-page__anchor-section"
									id="appointments"
									aria-label="Запланированные приемы"
								>
									<h2 className="base-info__title">Запланированные приемы питомцев</h2>

									{!user?.client_id ? (
										<p className="profile-page__section-text">Нет привязки к аккаунту клиента.</p>
									) : isClientAppointmentsLoading ? (
										<p className="profile-page__section-text">Загрузка...</p>
									) : upcomingClientAppointmentsByPet.length === 0 ? (
										<p className="profile-page__section-text">Нет запланированных приемов.</p>
									) : (
										<div className="profile-page__appointments-groups">
											{upcomingClientAppointmentsByPet.map((group) => (
												<div key={group.pet_id} className="profile-page__appointments-group">
													<h3 className="profile-page__appointments-pet-title">{group.pet_name}</h3>

													<ul className="profile-page__appointments">
														{group.items.map((appointment) => (
															<li key={appointment.id} className="profile-page__appointment">
																<div className="profile-page__appointment-main">
																	<span className="profile-page__appointment-datetime">
																		{new Date(appointment.datetime).toLocaleString('ru-RU', {
																			day: '2-digit',
																			month: '2-digit',
																			year: 'numeric',
																			hour: '2-digit',
																			minute: '2-digit',
																		})}
																	</span>
																	<span className="profile-page__appointment-doctor">
																		Врач: {appointment.doctor_last_name} {appointment.doctor_first_name}
																	</span>
																</div>
																{appointment.visit_reason ? (
																	<div className="profile-page__appointment-reason">{appointment.visit_reason}</div>
																) : null}
															</li>
														))}
													</ul>
												</div>
											))}
										</div>
									)}
								</section>
							)}

							{isDoctor && (
								<section
									className="base-info profile-page__anchor-section"
									id="appointments"
									aria-label="Запланированные приемы"
								>
									<h2 className="base-info__title">Запланированные приемы</h2>

									{!doctorId ? (
										<p className="profile-page__section-text">Нет привязки к аккаунту врача.</p>
									) : isDoctorAppointmentsLoading ? (
										<p className="profile-page__section-text">Загрузка...</p>
									) : upcomingDoctorAppointments.length === 0 ? (
										<p className="profile-page__section-text">Нет запланированных приемов.</p>
									) : (
										<ul className="profile-page__appointments">
											{upcomingDoctorAppointments.map((appointment) => (
												<li key={appointment.id} className="profile-page__appointment">
													<div className="profile-page__appointment-main">
														<strong className="profile-page__appointment-pet">{appointment.pet_name}</strong>
														<span className="profile-page__appointment-datetime">
															{new Date(appointment.datetime).toLocaleString('ru-RU', {
																day: '2-digit',
																month: '2-digit',
																year: 'numeric',
																hour: '2-digit',
																minute: '2-digit',
															})}
														</span>
													</div>
													{appointment.visit_reason ? (
														<div className="profile-page__appointment-reason">{appointment.visit_reason}</div>
													) : null}
												</li>
											))}
										</ul>
									)}
								</section>
							)}

							{isDoctor && (
								<section
									className="address-info profile-page__anchor-section"
									id="blog"
									aria-label="Блог"
								>
									<h2 className="address-info__title">Блог</h2>
									<div className="address-info__fields">
										<p className="profile-page__section-text">
											Этот блок уже выделен под профиль врача с блогом. Сюда можно
											без изменения навигации добавить статьи, заметки и рекомендации
											для клиентов.
										</p>
									</div>
								</section>
							)}
						</div>
					</div>
				</main>

				{canEditClientProfile && (
					<EditProfileModal
						open={isEditOpen}
						onOpenChange={setIsEditOpen}
						first_name={clientProfile?.first_name ?? ''}
						last_name={clientProfile?.last_name ?? ''}
						email={clientProfile?.email ?? ''}
						phone={clientProfile?.phone_number ?? ''}
						onSubmit={handleEditSubmit}
					/>
				)}

				<AppFooter />
			</div>
		</div>
	)
}

export default ProfilePage
