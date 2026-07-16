import { Navigate } from 'react-router-dom'
import { useEffect, useMemo, useState } from 'react'
import AppFooter from '../app-footer/app-footer'
import AppHeader from '../app-header/app-header'
import ConfirmActionModal from '../confirm-action-modal/confirm-action-modal'
import EditProfileModal from '../edit-profile-modal/edit-profile-modal'
import LoadingSpinner from '../loading-spinner/loading-spinner'
import ProfileBaseInfo from './profile-base-info/profile-base-info'
import ProfileClientAppointments from './profile-client-appointments/profile-client-appointments'
import ProfileDoctorAppointments from './profile-doctor-appointments/profile-doctor-appointments'
import ProfileSidebar from './profile-sidebar/profile-sidebar'
import ProfileToolbar from './profile-toolbar/profile-toolbar'
import { AppRoute } from '../../const'
import { useAppDispatch, useAppSelector } from '../../hooks'
import { cancelAppointmentAction, fetchClientAppointmentsAction, fetchDoctorAppointmentsAction } from '../../store/api-actions/appointments'
import { fetchClientInfoAction, updateClientAction } from '../../store/api-actions/client'
import { fetchDoctorInfoAction } from '../../store/api-actions/doctors'
import { fetchPetsInfoAction } from '../../store/api-actions/pets'
import { getClientAppointments, getClientAppointmentsLoading, getDoctorAppointments, getDoctorAppointmentsLoading, getDoctorInfo, getPetsInfo, getUserData } from '../../store/selectors'
import { AppointmentDto } from '../../types/appointment'
import { EditClientFormData } from '../../types/edit-info'
import { isAdminUser } from '../../utils/routing'
import './profile-page.css'

const DASH = '-'

type ClientAppointmentGroup = {
	pet_id: string
	pet_name: string
	items: AppointmentDto[]
}

type PetVisitStat = {
	petId: string
	petName: string
	visitsCount: number
}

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
	const doctorAppointments = useAppSelector(getDoctorAppointments)
	const isDoctorAppointmentsLoading = useAppSelector(getDoctorAppointmentsLoading)
	const clientAppointments = useAppSelector(getClientAppointments)
	const isClientAppointmentsLoading = useAppSelector(getClientAppointmentsLoading)
	const doctorInfo = useAppSelector(getDoctorInfo)
	const clientProfile = useAppSelector((state) => state.clientInfo)
	const isLoadingProfile = useAppSelector((state) => state.isClientInfoLoading)

	const [isEditOpen, setIsEditOpen] = useState(false)
	const [appointmentToCancel, setAppointmentToCancel] = useState<AppointmentDto | null>(null)
	const [cancellingAppointmentId, setCancellingAppointmentId] = useState<string | null>(null)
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

	const upcomingClientAppointmentsByPet = useMemo<ClientAppointmentGroup[]>(() => {
		const grouped = new Map<string, ClientAppointmentGroup>()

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
		if (!doctorId || !isDoctor) {
			return
		}

		dispatch(fetchDoctorInfoAction(doctorId))
		dispatch(fetchDoctorAppointmentsAction(doctorId))
	}, [dispatch, doctorId, isDoctor])

	const doctorProfile = useMemo(
		() => (doctorId ? doctorInfo : null),
		[doctorId, doctorInfo]
	)

	const firstName = isDoctor
		? valueOrDash(doctorProfile?.first_name)
		: valueOrDash(clientProfile?.first_name)
	const lastName = isDoctor
		? valueOrDash(doctorProfile?.last_name)
		: valueOrDash(clientProfile?.last_name)
	const email = valueOrDash(clientProfile?.email)
	const login = valueOrDash(clientProfile?.login)
	const phone = valueOrDash(clientProfile?.phone_number)

	const fullNameParts = [lastName, firstName].filter((part) => part !== DASH)
	const fullName = fullNameParts.length > 0 ? fullNameParts.join(' ') : DASH
	const completedMonthlyAppointments = useMemo(() => {
		if (isDoctor) {
			return []
		}

		const now = new Date()
		const nowMs = now.getTime()
		const currentMonth = now.getMonth()
		const currentYear = now.getFullYear()

		return clientAppointments.filter((appointment) => {
			const appointmentDate = new Date(appointment.datetime)
			if (Number.isNaN(appointmentDate.getTime())) {
				return false
			}

			const isSameMonth =
				appointmentDate.getMonth() === currentMonth &&
				appointmentDate.getFullYear() === currentYear

			if (!isSameMonth) {
				return false
			}

			if (appointment.status === 'COMPLETED') {
				return true
			}

			if (appointment.walk_in) {
				return appointmentDate.getTime() <= nowMs
			}

			return false
		})
	}, [clientAppointments, isDoctor])

	const completedDoctorAppointmentsThisMonth = useMemo(() => {
		if (!isDoctor) {
			return []
		}

		const now = new Date()
		const currentMonth = now.getMonth()
		const currentYear = now.getFullYear()

		return doctorAppointments.filter((appointment) => {
			if (appointment.status !== 'COMPLETED') {
				return false
			}

			const appointmentDate = new Date(appointment.datetime)
			if (Number.isNaN(appointmentDate.getTime())) {
				return false
			}

			return appointmentDate.getMonth() === currentMonth && appointmentDate.getFullYear() === currentYear
		})
	}, [doctorAppointments, isDoctor])

	const monthlyPetVisitStats = useMemo<PetVisitStat[]>(() => {
		const visitCountByPetId = new Map<string, number>()

		completedMonthlyAppointments.forEach((appointment) => {
			visitCountByPetId.set(
				appointment.pet_id,
				(visitCountByPetId.get(appointment.pet_id) ?? 0) + 1,
			)
		})

		return pets
			.map((pet) => ({
				petId: pet.id,
				petName: pet.petName,
				visitsCount: visitCountByPetId.get(pet.id) ?? 0,
			}))
			.sort((a, b) => b.visitsCount - a.visitsCount || a.petName.localeCompare(b.petName))
	}, [completedMonthlyAppointments, pets])

	const monthlyLabel = useMemo(
		() =>
			new Intl.DateTimeFormat('ru-RU', { month: 'long', year: 'numeric' }).format(new Date()),
		[],
	)

	const totalMonthlyVisits = completedMonthlyAppointments.length
	const doctorMonthlyAppointmentsCount = isDoctorAppointmentsLoading ? DASH : String(completedDoctorAppointmentsThisMonth.length)

	if (!user || (canEditClientProfile && isLoadingProfile)) {
		return <LoadingSpinner />
	}

	if (isAdminUser(user)) {
		return <Navigate to={AppRoute.AdminAppointments} />
	}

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

	const handleCancelAppointment = async () => {
		const clientId = user?.client_id
		if (!clientId || !appointmentToCancel) {
			return
		}

		setCancellingAppointmentId(appointmentToCancel.id)
		const resultAction = await dispatch(cancelAppointmentAction({
			appointmentId: appointmentToCancel.id,
		}))
		setCancellingAppointmentId(null)

		if (!cancelAppointmentAction.fulfilled.match(resultAction)) {
			return
		}

		setAppointmentToCancel(null)
		dispatch(fetchClientAppointmentsAction(clientId))
	}

	return (
		<div className="page profile-page">
			<div className="page__container profile-page__container">
				<AppHeader />

				<main className="profile-page__main" aria-label="Профиль пользователя">
					<ProfileToolbar
						title={isDoctor ? 'Профиль врача' : 'Мой профиль'}
						canEdit={canEditClientProfile}
						onEditClick={() => setIsEditOpen(true)}
					/>

					<div className="profile-page__grid">
						<div className="profile-page__left">
							<ProfileSidebar
								fullName={fullName}
								login={login}
								isDoctor={isDoctor}
								avatarUrl={doctorProfile?.avatar ?? null}
								doctorMonthlyAppointmentsCount={doctorMonthlyAppointmentsCount}
								petVisitStats={monthlyPetVisitStats}
								monthlyLabel={monthlyLabel}
								totalMonthlyVisits={totalMonthlyVisits}
							/>
						</div>

						<div className="profile-page__right">
							<ProfileBaseInfo
								isDoctor={isDoctor}
								specialization={doctorProfile?.specialization_name}
								firstName={firstName}
								lastName={lastName}
								email={email}
								phone={phone}
							/>

							{!isDoctor && (
								<ProfileClientAppointments
									clientId={user.client_id}
									isLoading={isClientAppointmentsLoading}
									groups={upcomingClientAppointmentsByPet}
									cancellingAppointmentId={cancellingAppointmentId}
									onCancelAppointment={(appointmentId) => {
										const appointment = upcomingClientAppointments.find((item) => item.id === appointmentId) ?? null
										setAppointmentToCancel(appointment)
									}}
								/>
							)}

							{isDoctor && (
								<ProfileDoctorAppointments
									doctorId={doctorId}
									isLoading={isDoctorAppointmentsLoading}
									appointments={upcomingDoctorAppointments}
								/>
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

				<ConfirmActionModal
					open={Boolean(appointmentToCancel)}
					onOpenChange={(open) => {
						if (!open && !cancellingAppointmentId) {
							setAppointmentToCancel(null)
						}
					}}
					title="Отменить запись?"
					description={appointmentToCancel
						? `Запись на ${new Date(appointmentToCancel.datetime).toLocaleString('ru-RU', {
							day: '2-digit',
							month: '2-digit',
							year: 'numeric',
							hour: '2-digit',
							minute: '2-digit',
						})} будет отменена.`
						: undefined}
					confirmText="Отменить запись"
					isLoading={Boolean(cancellingAppointmentId)}
					onConfirm={handleCancelAppointment}
				/>

				<AppFooter />
			</div>
		</div>
	)
}

export default ProfilePage
