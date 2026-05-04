import { Navigate } from 'react-router-dom'
import { useEffect, useMemo, useState } from 'react'
import AddDiaryNoteModal from '../add-diary-note-modal/add-diary-note-modal'
import AppFooter from '../app-footer/app-footer'
import AppHeader from '../app-header/app-header'
import AddPetModal from '../add-pet-modal/add-pet-modal'
import ConfirmActionModal from '../confirm-action-modal/confirm-action-modal'
import EditPetModal from '../edit-pet-modal/edit-pet-modal'
import LoadingSpinner from '../loading-spinner/loading-spinner'
import PetDiary from '../pet-diary/pet-diary'
import PetGallery from '../pet-gallery/pet-gallery'
import PetOverview from '../pet-overview/pet-overview'
import { PetSectionTabs } from '../pet-section-tabs/pet-section-tabs'
import PetsSidebar from '../pets-sidebar/pets-sidebar'
import VetHistory from '../vet-history/vet-history'
import { AppRoute } from '../../const'
import { useAppDispatch, useAppSelector } from '../../hooks'
import {
	addDiaryNoteAction,
	addPetPhotosAction,
	cancelAppointmentAction,
	createPetAction,
	deletePetPhotoAction,
	fetchClientAppointmentsAction,
	fetchDiaryNotesAction,
	fetchPetPhotosAction,
	fetchPetsInfoAction,
	updatePetAction,
} from '../../store/api-actions'
import {
	getClientAppointments,
	getClientAppointmentsLoading,
	getPetGalleryLoading,
	getPetsInfo,
	getPetsInfoLoading,
	getUserData,
} from '../../store/selectors'
import { AddDiaryNoteFormData, AddPetFormData, PetDtoResponse } from '../../types/pet-info'
import { isAdminUser, isDoctorUser } from '../../utils/routing'
import './pets-page.css'

function PetsPage() {
	const dispatch = useAppDispatch()
	const user = useAppSelector(getUserData)
	const pets = useAppSelector(getPetsInfo)
	const isPetsLoading = useAppSelector(getPetsInfoLoading)
	const isPetGalleryLoading = useAppSelector(getPetGalleryLoading)
	const clientAppointments = useAppSelector(getClientAppointments)
	const isClientAppointmentsLoading = useAppSelector(getClientAppointmentsLoading)
	const [selectedPetId, setSelectedPetId] = useState<string | null>(null)
	const [isAddPetOpen, setIsAddPetOpen] = useState(false)
	const [isEditPetOpen, setIsEditPetOpen] = useState(false)
	const [isAddDiaryNoteOpen, setIsAddDiaryNoteOpen] = useState(false)
	const [isCancelAppointmentModalOpen, setIsCancelAppointmentModalOpen] = useState(false)
	const [cancelAppointmentId, setCancelAppointmentId] = useState<string | null>(null)
	const [isCancelSubmitting, setIsCancelSubmitting] = useState(false)
	const [sectionMode, setSectionMode] = useState<'diary' | 'history'>('diary')

	const diaryNotes = useAppSelector((state) => state.diaryNotes)
	const isDiaryLoading = useAppSelector((state) => state.isDiaryLoading)

	useEffect(() => {
		const clientId = user?.client_id
		if (!clientId) {
			return
		}
		dispatch(fetchPetsInfoAction(clientId))
	}, [dispatch, user?.client_id])

	useEffect(() => {
		const clientId = user?.client_id
		if (!clientId) {
			return
		}

		dispatch(fetchClientAppointmentsAction(clientId))
	}, [dispatch, user?.client_id])

	useEffect(() => {
		if (!pets.length) {
			setSelectedPetId(null)
			return
		}

		if (selectedPetId && pets.some((pet) => pet.id === selectedPetId)) {
			return
		}

		setSelectedPetId(pets[0].id)
	}, [pets, selectedPetId])

	const activePet: PetDtoResponse | null = useMemo(() => {
		if (!selectedPetId) {
			return pets[0] ?? null
		}

		return pets.find((pet) => pet.id === selectedPetId) ?? pets[0] ?? null
	}, [pets, selectedPetId])

	useEffect(() => {
		const petId = activePet?.id
		if (!petId) {
			return
		}
		void dispatch(fetchDiaryNotesAction(petId))
	}, [dispatch, activePet?.id])

	const appointmentVisits = useMemo(() => {
		const petId = activePet?.id
		if (!petId) {
			return []
		}

		const statusToMeta = (statusRaw: string, isWalkIn: boolean) => {
			const normalized = statusRaw?.toUpperCase?.() ?? String(statusRaw).toUpperCase()

			if (isWalkIn) {
				if (normalized === 'NEW' || normalized === 'CONFIRMED') {
					return { tone: 'planned' as const, label: 'Экстренный' }
				}
				if (normalized === 'COMPLETED') {
					return { tone: 'completed' as const, label: 'Экстренный' }
				}
				if (normalized === 'CANCELLED') {
					return { tone: 'cancelled' as const, label: 'Экстренный' }
				}
			}

			if (normalized === 'NEW' || normalized === 'CONFIRMED') {
				return { tone: 'planned' as const, label: 'Запланирован' }
			}
			if (normalized === 'COMPLETED') {
				return { tone: 'completed' as const, label: 'Завершен' }
			}
			if (normalized === 'CANCELLED') {
				return { tone: 'cancelled' as const, label: 'Отменен' }
			}
			return { tone: 'unknown' as const, label: normalized || 'Неизвестно' }
		}

		return clientAppointments
			.filter((appointment) => appointment.pet_id === petId)
			.map((appointment) => {
				const meta = statusToMeta(appointment.status, Boolean(appointment.walk_in))
				const date = new Date(appointment.datetime)
				const datetimeMs = Number.isNaN(date.getTime()) ? undefined : date.getTime()

				const dateLabel = datetimeMs
					? date.toLocaleString('ru-RU', { day: '2-digit', month: '2-digit', year: 'numeric', hour: '2-digit', minute: '2-digit' })
					: appointment.datetime

				const vetName = `${appointment.doctor_last_name} ${appointment.doctor_first_name}`.trim() || '-'

				return {
					id: appointment.id,
					date: dateLabel,
					vetName,
					notes: appointment.visit_reason,
					statusLabel: meta.label,
					statusTone: meta.tone,
					datetimeMs,
				}
			})
			.sort((a, b) => (b.datetimeMs ?? 0) - (a.datetimeMs ?? 0))
	}, [activePet?.id, clientAppointments])

	const handleCancelAppointment = (appointmentId: string) => {
		setCancelAppointmentId(appointmentId)
		setIsCancelAppointmentModalOpen(true)
	}

	const handleCancelAppointmentConfirm = async () => {
		if (!cancelAppointmentId) {
			return
		}

		const clientId = user?.client_id
		if (!clientId) {
			return
		}

		setIsCancelSubmitting(true)
		try {
			const resultAction = await dispatch(cancelAppointmentAction({ appointmentId: cancelAppointmentId }))
			if (cancelAppointmentAction.fulfilled.match(resultAction)) {
				setIsCancelAppointmentModalOpen(false)
				setCancelAppointmentId(null)
				dispatch(fetchClientAppointmentsAction(clientId))
			}
		} finally {
			setIsCancelSubmitting(false)
		}
	}

	if (!user || isPetsLoading) {
		return <LoadingSpinner />
	}

	if (isAdminUser(user)) {
		return <Navigate to={AppRoute.AdminAppointments} />
	}

	if (isDoctorUser(user) && !user.client_id) {
		return <Navigate to={AppRoute.Profile} />
	}

	const handleAddPetSubmit = async (payload: AddPetFormData) => {
		const clientId = user?.client_id
		if (!clientId) {
			return
		}

		const resultAction = await dispatch(createPetAction({ clientId, payload }))
		if (createPetAction.fulfilled.match(resultAction)) {
			setIsAddPetOpen(false)
		}
	}

	const handleEditPetSubmit = async (payload: AddPetFormData) => {
		if (!activePet?.id) {
			return
		}

		const resultAction = await dispatch(updatePetAction({
			petId: activePet.id,
			payload,
		}))

		if (updatePetAction.fulfilled.match(resultAction)) {
			setIsEditPetOpen(false)
		}
	}

	const handleAddDiaryNoteSubmit = async (payload: AddDiaryNoteFormData) => {
		if (!activePet?.id) {
			return
		}

		const resultAction = await dispatch(addDiaryNoteAction({
			petId: activePet.id,
			payload,
		}))
		if (addDiaryNoteAction.fulfilled.match(resultAction)) {
			setIsAddDiaryNoteOpen(false)
		}
	}

	const handleFetchPetPhotos = async () => {
		if (!activePet?.id) {
			return
		}

		await dispatch(fetchPetPhotosAction(activePet.id))
	}

	const handleAddPetPhotos = async (files: File[]) => {
		if (!activePet?.id || files.length === 0) {
			return false
		}

		const resultAction = await dispatch(addPetPhotosAction({
			petId: activePet.id,
			photos: files,
		}))

		return addPetPhotosAction.fulfilled.match(resultAction)
	}

	const handleDeletePetPhoto = async (photoUrl: string) => {
		if (!activePet?.id) {
			return false
		}

		const resultAction = await dispatch(deletePetPhotoAction({
			petId: activePet.id,
			photoUrl,
		}))

		return deletePetPhotoAction.fulfilled.match(resultAction)
	}

	return (
		<div className="page pets-page">
			<div className="page__container pets-page__container">
				<AppHeader />
				<main className="pets-page__main">
					<div className="pets-page__layout">
						<PetsSidebar
							pets={pets}
							selectedPetId={selectedPetId}
							onSelectPet={setSelectedPetId}
							onAddPet={() => setIsAddPetOpen(true)}
						/>
						{activePet ? (
							<section className="pets-page__content">
								<PetOverview pet={activePet} onEditPet={() => setIsEditPetOpen(true)} />
								<PetSectionTabs mode={sectionMode} onModeChange={setSectionMode} />
								{sectionMode === 'diary' ? (
									<div className="pets-page__bottom">
										<PetDiary
											notes={diaryNotes}
											isLoading={isDiaryLoading}
											onAddDiaryNote={() => setIsAddDiaryNoteOpen(true)}
										/>
										<PetGallery
											key={activePet.id}
											petName={activePet.petName}
											photos={activePet.photosUrl}
											isLoading={isPetGalleryLoading}
											onFetchPhotos={handleFetchPetPhotos}
											onAddPhotos={handleAddPetPhotos}
											onDeletePhoto={handleDeletePetPhoto}
										/>
									</div>
								) : (
									<VetHistory
										visits={appointmentVisits}
										isLoading={isClientAppointmentsLoading}
										onCancelVisit={handleCancelAppointment}
									/>
								)}
							</section>
						) : (
							<section className="pets-page__empty">
								<h1>Мои питомцы</h1>
								<p>Добавьте питомца, чтобы начать вести его профиль.</p>
							</section>
						)}
					</div>
				</main>
				<AddPetModal open={isAddPetOpen} onOpenChange={setIsAddPetOpen} onSubmit={handleAddPetSubmit} />
				{activePet && (
					<EditPetModal
						key={`${activePet.id}-${isEditPetOpen ? 'open' : 'closed'}`}
						open={isEditPetOpen}
						pet={activePet}
						onOpenChange={setIsEditPetOpen}
						onSubmit={handleEditPetSubmit}
					/>
				)}
				{activePet && (
					<AddDiaryNoteModal
						open={isAddDiaryNoteOpen}
						onOpenChange={setIsAddDiaryNoteOpen}
						onSubmit={handleAddDiaryNoteSubmit}
					/>
				)}
				<ConfirmActionModal
					open={isCancelAppointmentModalOpen}
					onOpenChange={(open) => {
						setIsCancelAppointmentModalOpen(open)
						if (!open) {
							setCancelAppointmentId(null)
						}
					}}
					title="Отменить запись?"
					description="Вы уверены, что хотите отменить запись на прием?"
					confirmText="Отменить запись"
					cancelText="Назад"
					isLoading={isCancelSubmitting}
					onConfirm={handleCancelAppointmentConfirm}
				/>
				<AppFooter />
			</div>
		</div>
	)
}

export default PetsPage
