import * as Dialog from '@radix-ui/react-dialog'
import { FormEvent, useEffect, useMemo, useState } from 'react'
import { useAppDispatch } from '../../hooks'
import { fetchBreedOptionsAction, fetchSpeciesOptionsAction } from '../../store/api-actions/lookups'
import { AddPetFormData, BreedOption, PetDtoResponse, SpeciesOption } from '../../types/pet-info'
import { applyPetImageFallback, DEFAULT_PET_IMAGE } from '../../utils/images'
import './edit-pet-modal.css'

type EditPetModalProps = {
	open: boolean
	pet: PetDtoResponse
	onOpenChange: (open: boolean) => void
	onSubmit: (data: AddPetFormData) => Promise<void> | void
}

function EditPetModal({ open, pet, onOpenChange, onSubmit }: EditPetModalProps) {
	const dispatch = useAppDispatch()
	const CUSTOM_BREED_VALUE = '__custom_breed__'
	const [previewUrl, setPreviewUrl] = useState<string | null>(pet.avatarUrl)
	const [species, setSpecies] = useState<SpeciesOption[]>([])
	const [breeds, setBreeds] = useState<BreedOption[]>([])
	const [selectedSpeciesId, setSelectedSpeciesId] = useState<number | null>(pet.speciesId)
	const [selectedSpeciesName, setSelectedSpeciesName] = useState<string>('')
	const [selectedBreedName, setSelectedBreedName] = useState<string>('')
	const [customBreedName, setCustomBreedName] = useState<string>('')
	const [isLoadingSpecies, setIsLoadingSpecies] = useState(false)
	const [isLoadingBreeds, setIsLoadingBreeds] = useState(false)
	const [isSubmitting, setIsSubmitting] = useState(false)
	const [isInitialValuesPending, setIsInitialValuesPending] = useState(true)
	const [gender, setGender] = useState<string>(pet.gender)
	const [sterilized, setSterilized] = useState<string>(String(pet.sterilized))
	const [chipped, setChipped] = useState<string>(String(pet.chipped))
	const previewImage = useMemo(() => previewUrl || DEFAULT_PET_IMAGE, [previewUrl])

	const isCustomBreedSelected =
		selectedBreedName === CUSTOM_BREED_VALUE ||
		(Boolean(selectedSpeciesId) && !isLoadingBreeds && breeds.length === 0)
	const effectiveBreedName = isCustomBreedSelected ? customBreedName.trim() : selectedBreedName

	const isSubmitDisabled =
		isSubmitting ||
		isLoadingSpecies ||
		isLoadingBreeds ||
		!selectedSpeciesName ||
		!effectiveBreedName ||
		species.length === 0 ||
		(breeds.length === 0 && customBreedName.trim().length === 0)

	useEffect(() => {
		if (!open) {
			return
		}

		setPreviewUrl(pet.avatarUrl)
		setSelectedSpeciesId(pet.speciesId)
		setSelectedSpeciesName('')
		setSelectedBreedName('')
		setCustomBreedName('')
		setBreeds([])
		setIsInitialValuesPending(true)
		setGender(pet.gender)
		setSterilized(String(pet.sterilized))
		setChipped(String(pet.chipped))
	}, [open, pet.avatarUrl, pet.speciesId, pet.gender, pet.sterilized, pet.chipped])

	useEffect(() => {
		if (!open) {
			return
		}

		let isMounted = true
		setIsLoadingSpecies(true)

		dispatch(fetchSpeciesOptionsAction())
			.then((resultAction) => {
				if (!isMounted) {
					return
				}

				if (fetchSpeciesOptionsAction.fulfilled.match(resultAction)) {
					const data = resultAction.payload
					setSpecies(data)
					const matchedSpecies = data.find((item) => item.id === pet.speciesId) ?? data[0]

					if (matchedSpecies) {
						setSelectedSpeciesId(matchedSpecies.id)
						setSelectedSpeciesName(matchedSpecies.name)
					} else {
						setSelectedSpeciesId(null)
						setSelectedSpeciesName('')
					}

					return
				}

				setSpecies([])
				setSelectedSpeciesId(null)
				setSelectedSpeciesName('')
			})
			.finally(() => {
				if (isMounted) {
					setIsLoadingSpecies(false)
				}
			})

		return () => {
			isMounted = false
		}
	}, [dispatch, open, pet.speciesId])

	useEffect(() => {
		if (!selectedSpeciesId) {
			setBreeds([])
			setSelectedBreedName('')
			setCustomBreedName('')
			return
		}

		let isMounted = true
		setIsLoadingBreeds(true)

		dispatch(fetchBreedOptionsAction({ speciesId: selectedSpeciesId }))
			.then((resultAction) => {
				if (!isMounted) {
					return
				}

				if (fetchBreedOptionsAction.fulfilled.match(resultAction)) {
					const data = resultAction.payload
					setBreeds(data)

					if (isInitialValuesPending) {
						const matchedBreed = data.find((item) => item.name === pet.breedName)

						if (matchedBreed) {
							setSelectedBreedName(matchedBreed.name)
							setCustomBreedName('')
						} else if (pet.breedName) {
							setSelectedBreedName(CUSTOM_BREED_VALUE)
							setCustomBreedName(pet.breedName)
						} else {
							setSelectedBreedName(data[0]?.name ?? '')
							setCustomBreedName('')
						}

						setIsInitialValuesPending(false)
						return
					}

					setSelectedBreedName(data[0]?.name ?? '')
					setCustomBreedName('')
					return
				}

				if (isInitialValuesPending && pet.breedName) {
					setBreeds([])
					setSelectedBreedName(CUSTOM_BREED_VALUE)
					setCustomBreedName(pet.breedName)
					setIsInitialValuesPending(false)
					return
				}

				setBreeds([])
				setSelectedBreedName('')
				setCustomBreedName('')
			})
			.finally(() => {
				if (isMounted) {
					setIsLoadingBreeds(false)
				}
			})

		return () => {
			isMounted = false
		}
	}, [dispatch, isInitialValuesPending, pet.breedName, selectedSpeciesId])

	const handleSubmit = async (evt: FormEvent<HTMLFormElement>) => {
		evt.preventDefault()
		if (isSubmitDisabled) {
			return
		}

		const formData = new FormData(evt.currentTarget)
		const avatar = formData.get('avatar')
		setIsSubmitting(true)

		try {
			await onSubmit({
				petName: String(formData.get('petName') ?? '').trim(),
				species: selectedSpeciesName,
				breed: effectiveBreedName,
				birthday: String(formData.get('birthday') ?? '').trim(),
				gender: gender.trim(),
				sterilized: sterilized === 'true',
				chipped: chipped === 'true',
				features: String(formData.get('features') ?? '').trim(),
				weight: Number(formData.get('weight') ?? 1),
				avatar: avatar instanceof File && avatar.size > 0 ? avatar : null,
			})
		} finally {
			setIsSubmitting(false)
		}
	}

	return (
		<Dialog.Root open={open} onOpenChange={onOpenChange}>
			<Dialog.Portal>
				<Dialog.Overlay className="add-pet-modal__overlay" />
				<Dialog.Content className="add-pet-modal__content">
					<Dialog.Title className="add-pet-modal__title">Редактировать питомца</Dialog.Title>

					<form className="add-pet-modal__form" onSubmit={handleSubmit}>
						<label className="add-pet-modal__photo">
							<input
								className="add-pet-modal__photo-input"
								type="file"
								name="avatar"
								accept="image/*"
								onChange={(evt) => {
									const file = evt.currentTarget.files?.[0]
									setPreviewUrl(file ? URL.createObjectURL(file) : pet.avatarUrl)
								}}
							/>
							<img
								className="add-pet-modal__photo-preview"
								src={previewImage}
								alt="Фото питомца"
								onError={applyPetImageFallback}
							/>
							<span>
								<b>Фото питомца</b>
								<small>(нажмите или перетащите)</small>
							</span>
						</label>

						<div className="add-pet-modal__grid">
							<label>
								<span>Кличка</span>
								<input className="app-field-input" name="petName" placeholder="Введите кличку" defaultValue={pet.petName} required />
							</label>
							<label>
								<span>Вид</span>
								<select
									className="app-field-select"
									value={selectedSpeciesName}
									onChange={(evt) => {
										const nextSpeciesName = evt.target.value
										setSelectedSpeciesName(nextSpeciesName)
										const selected = species.find((item) => item.name === nextSpeciesName)
										setSelectedSpeciesId(selected ? selected.id : null)
										setSelectedBreedName('')
										setCustomBreedName('')
									}}
									disabled={isLoadingSpecies || species.length === 0}
								>
									<option value="" disabled>{isLoadingSpecies ? 'Загрузка...' : 'Выберите вид'}</option>
									{species.map((item) => (
										<option key={item.id} value={item.name}>{item.name}</option>
									))}
								</select>
							</label>
							<label>
								<span>Порода</span>
								<div className="add-pet-modal__breed-group">
									<select
										className="app-field-select"
										disabled={isLoadingBreeds || breeds.length === 0}
										value={selectedBreedName}
										onChange={(evt) => {
											const value = evt.target.value
											setSelectedBreedName(value)
											if (value !== CUSTOM_BREED_VALUE) {
												setCustomBreedName('')
											}
										}}
									>
										<option value="" disabled>{isLoadingBreeds ? 'Загрузка...' : 'Выберите породу'}</option>
										{breeds.map((item) => (
											<option key={item.id} value={item.name}>{item.name}</option>
										))}
										{breeds.length > 0 && <option value={CUSTOM_BREED_VALUE}>Другое...</option>}
									</select>
									{isCustomBreedSelected && (
										<input
											className="app-field-input"
											name="breed_custom"
											placeholder="Введите породу"
											value={customBreedName}
											onChange={(evt) => setCustomBreedName(evt.target.value)}
										/>
									)}
								</div>
							</label>
							<label>
								<span>Дата рождения</span>
								<input className="app-field-input" name="birthday" type="date" defaultValue={pet.birthday} required />
							</label>
							<label>
								<span>Пол</span>
								<select
									className="app-field-select"
									value={gender}
									onChange={(evt) => setGender(evt.target.value)}
								>
									<option value="MALE">Самец</option>
									<option value="FEMALE">Самка</option>
								</select>
							</label>
							<label>
								<span>Вес (кг)</span>
								<input className="app-field-input" name="weight" type="number" min="0.1" step="0.1" defaultValue={String(pet.weight || 1)} required />
							</label>
							<label>
								<span>Стерилизован ли ваш питомец</span>
								<select
									className="app-field-select"
									value={sterilized}
									onChange={(evt) => setSterilized(evt.target.value)}
								>
									<option value="true">Да</option>
									<option value="false">Нет</option>
								</select>
							</label>
							<label>
								<span>Чипирован ли ваш питомец</span>
								<select
									className="app-field-select"
									value={chipped}
									onChange={(evt) => setChipped(evt.target.value)}
								>
									<option value="true">Да</option>
									<option value="false">Нет</option>
								</select>
							</label>
						</div>

						<div className="add-pet-modal__actions">
							<Dialog.Close asChild>
								<button type="button" className="add-pet-modal__button add-pet-modal__button--ghost">Отмена</button>
							</Dialog.Close>
							<button type="submit" className="add-pet-modal__button add-pet-modal__button--primary" disabled={isSubmitDisabled}>
								Сохранить изменения
							</button>
						</div>
					</form>

					<Dialog.Close asChild>
						<button type="button" className="add-pet-modal__close" aria-label="Закрыть">x</button>
					</Dialog.Close>
				</Dialog.Content>
			</Dialog.Portal>
		</Dialog.Root>
	)
}

export default EditPetModal
