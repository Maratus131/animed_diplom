import { Navigate } from 'react-router-dom'
import { useEffect, useMemo, useState } from 'react'
import AddDiaryNoteModal from '../add-diary-note-modal/add-diary-note-modal'
import AppFooter from '../app-footer/app-footer'
import AppHeader from '../app-header/app-header'
import AddPetModal from '../add-pet-modal/add-pet-modal'
import EditPetModal from '../edit-pet-modal/edit-pet-modal'
import LoadingSpinner from '../loading-spinner/loading-spinner'
import PetAppointmentHistory from '../pet-appointment-history/pet-appointment-history'
import PetDiary from '../pet-diary/pet-diary'
import PetGallery from '../pet-gallery/pet-gallery'
import PetMedicalCard from '../pet-medical-card/pet-medical-card'
import PetOverview from '../pet-overview/pet-overview'
import { PetSectionTabs } from '../pet-section-tabs/pet-section-tabs'
import PetsSidebar from '../pets-sidebar/pets-sidebar'
import { AppRoute } from '../../const'
import { useAppDispatch, useAppSelector } from '../../hooks'
import {
	addPetPhotosAction,
	createPetAction,
	deletePetPhotoAction,
	fetchPetPhotosAction,
	fetchPetsInfoAction,
	updatePetAction,
} from '../../store/api-actions/pets'
import { addDiaryNoteAction, fetchDiaryNotesAction } from '../../store/api-actions/client'
import { fetchPetMedicalCardAction } from '../../store/api-actions/pet-medical-card'
import {
	getPetGalleryLoading,
	getPetsInfo,
	getPetsInfoLoading,
	getUserData,
} from '../../store/selectors'
import type { AddDiaryNoteFormData, AddPetFormData, PetDtoResponse } from '../../types/pet-info'
import type { PetMedicalCardDto } from '../../types/pet-medical-card'
import { isAdminUser, isDoctorUser } from '../../utils/routing'
import './pets-page.css'

function PetsPage() {
	const dispatch = useAppDispatch()
	const user = useAppSelector(getUserData)
	const pets = useAppSelector(getPetsInfo)
	const isPetsLoading = useAppSelector(getPetsInfoLoading)
	const isPetGalleryLoading = useAppSelector(getPetGalleryLoading)
	const diaryNotes = useAppSelector((state) => state.diaryNotes)
	const isDiaryLoading = useAppSelector((state) => state.isDiaryLoading)

	const [selectedPetId, setSelectedPetId] = useState<string | null>(null)
	const [isAddPetOpen, setIsAddPetOpen] = useState(false)
	const [isEditPetOpen, setIsEditPetOpen] = useState(false)
	const [isAddDiaryNoteOpen, setIsAddDiaryNoteOpen] = useState(false)
	const [sectionMode, setSectionMode] = useState<'diary' | 'medical'>('diary')
	const [medicalCard, setMedicalCard] = useState<PetMedicalCardDto | null>(null)
	const [isMedicalCardLoading, setIsMedicalCardLoading] = useState(false)

	useEffect(() => {
		const clientId = user?.client_id
		if (!clientId) {
			return
		}

		dispatch(fetchPetsInfoAction(clientId))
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
	}, [activePet?.id, dispatch])

	useEffect(() => {
		const petId = activePet?.id
		if (!petId) {
			setMedicalCard(null)
			return
		}

		setIsMedicalCardLoading(true)
		dispatch(fetchPetMedicalCardAction({ petId }))
			.then((resultAction) => {
				if (fetchPetMedicalCardAction.fulfilled.match(resultAction)) {
					setMedicalCard(resultAction.payload)
					return
				}

				setMedicalCard(null)
			})
			.finally(() => setIsMedicalCardLoading(false))
	}, [activePet?.id, dispatch])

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
									<div className="pets-page__medical">
										<PetMedicalCard
											visits={medicalCard?.visits ?? []}
											vaccinations={medicalCard?.vaccinations ?? []}
											isLoading={isMedicalCardLoading}
										/>
										<PetAppointmentHistory
											history={medicalCard?.history ?? []}
											isLoading={isMedicalCardLoading}
										/>
									</div>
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

				{activePet ? (
					<EditPetModal
						key={`${activePet.id}-${isEditPetOpen ? 'open' : 'closed'}`}
						open={isEditPetOpen}
						pet={activePet}
						onOpenChange={setIsEditPetOpen}
						onSubmit={handleEditPetSubmit}
					/>
				) : null}

				{activePet ? (
					<AddDiaryNoteModal
						open={isAddDiaryNoteOpen}
						onOpenChange={setIsAddDiaryNoteOpen}
						onSubmit={handleAddDiaryNoteSubmit}
					/>
				) : null}

				<AppFooter />
			</div>
		</div>
	)
}

export default PetsPage
