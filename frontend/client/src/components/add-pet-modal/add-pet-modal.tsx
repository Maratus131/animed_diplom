import * as Dialog from '@radix-ui/react-dialog'
import { Select } from 'antd'
import { FormEvent, useEffect, useMemo, useState } from 'react'
import { APIRoute } from '../../const'
import { api } from '../../services/api'
import { AddPetFormData, BreedOption, SpeciesOption } from '../../types/pet-info'
import { applyPetImageFallback, DEFAULT_PET_IMAGE } from '../../utils/images'
import './add-pet-modal.css'

type AddPetModalProps = {
	open: boolean
	onOpenChange: (open: boolean) => void
	onSubmit: (data: AddPetFormData) => Promise<void> | void
}

function AddPetModal({ open, onOpenChange, onSubmit }: AddPetModalProps) {
	const CUSTOM_BREED_VALUE = '__custom_breed__'
	const getSelectPopupContainer = (triggerNode: HTMLElement) => triggerNode.parentElement ?? triggerNode
	const [previewUrl, setPreviewUrl] = useState<string | null>(null)
	const [species, setSpecies] = useState<SpeciesOption[]>([])
	const [breeds, setBreeds] = useState<BreedOption[]>([])
	const [selectedSpeciesId, setSelectedSpeciesId] = useState<number | null>(null)
	const [selectedSpeciesName, setSelectedSpeciesName] = useState<string>('')
	const [selectedBreedName, setSelectedBreedName] = useState<string>('')
	const [customBreedName, setCustomBreedName] = useState<string>('')
	const [isLoadingSpecies, setIsLoadingSpecies] = useState(false)
	const [isLoadingBreeds, setIsLoadingBreeds] = useState(false)
	const [isSubmitting, setIsSubmitting] = useState(false)
	const [gender, setGender] = useState<string>('')
	const [sterilized, setSterilized] = useState<string>('')
	const [chipped, setChipped] = useState<string>('')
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
		!gender ||
		!sterilized ||
		!chipped ||
		species.length === 0 ||
		(breeds.length === 0 && customBreedName.trim().length === 0)

	useEffect(() => {
		if (!open) {
			return
		}

		let isMounted = true
		setIsLoadingSpecies(true)
		api.get<SpeciesOption[]>(APIRoute.Species)
			.then(({ data }) => {
				if (!isMounted) {
					return
				}
				setSpecies(data)
				if (data.length > 0) {
					setSelectedSpeciesId(data[0].id)
					setSelectedSpeciesName(data[0].name)
				}
			})
			.catch(() => {
				if (isMounted) {
					setSpecies([])
					setSelectedSpeciesId(null)
					setSelectedSpeciesName('')
				}
			})
			.finally(() => {
				if (isMounted) {
					setIsLoadingSpecies(false)
				}
			})

		return () => {
			isMounted = false
		}
	}, [open])

	useEffect(() => {
		if (!open) {
			return
		}

		setGender('')
		setSterilized('')
		setChipped('')
	}, [open])

	useEffect(() => {
		if (!selectedSpeciesId) {
			setBreeds([])
			setSelectedBreedName('')
			setCustomBreedName('')
			return
		}

		let isMounted = true
		setIsLoadingBreeds(true)
		api.get<BreedOption[]>(`${APIRoute.Breeds}?speciesId=${selectedSpeciesId}`)
			.then(({ data }) => {
				if (isMounted) {
					setBreeds(data)
					setSelectedBreedName(data[0]?.name ?? '')
					setCustomBreedName('')
				}
			})
			.catch(() => {
				if (isMounted) {
					setBreeds([])
					setSelectedBreedName('')
					setCustomBreedName('')
				}
			})
			.finally(() => {
				if (isMounted) {
					setIsLoadingBreeds(false)
				}
			})

		return () => {
			isMounted = false
		}
	}, [selectedSpeciesId])

	const handleSubmit = async (evt: FormEvent<HTMLFormElement>) => {
		evt.preventDefault();
		if (isSubmitDisabled) {
			return;
		}
		const formData = new FormData(evt.currentTarget);
		const avatar = formData.get('avatar');
		setIsSubmitting(true);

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
			});
		} finally {
			setIsSubmitting(false);
		}
	}

	return (
		<Dialog.Root open={open} onOpenChange={onOpenChange}>
			<Dialog.Portal>
				<Dialog.Overlay className="add-pet-modal__overlay" />
				<Dialog.Content className="add-pet-modal__content">
					<Dialog.Title className="add-pet-modal__title">Добавить нового питомца</Dialog.Title>

					<form className="add-pet-modal__form" onSubmit={handleSubmit}>
						<label className="add-pet-modal__photo">
							<input
								className="add-pet-modal__photo-input"
								type="file"
								name="avatar"
								accept="image/*"
								onChange={(evt) => {
									const file = evt.currentTarget.files?.[0]
									setPreviewUrl(file ? URL.createObjectURL(file) : null)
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
							<label><span>Кличка</span><input className="app-field-input" name="petName" placeholder="Введите кличку" required /></label>
							<label>
								<span>Вид</span>
								<Select
									className="app-field-select"
									getPopupContainer={getSelectPopupContainer}
									value={selectedSpeciesName}
									onChange={(selectedName) => {
										setSelectedSpeciesName(selectedName)
										const selected = species.find((item) => item.name === selectedName)
										setSelectedSpeciesId(selected ? selected.id : null)
									}}
									disabled={isLoadingSpecies || species.length === 0}
									placeholder={isLoadingSpecies ? 'Загрузка...' : 'Выберите вид'}
									options={species.map((item) => ({ value: item.name, label: item.name }))}
								/>
							</label>
							<label>
								<span>Порода</span>
								<div className="add-pet-modal__breed-group">
									<Select
										className="app-field-select"
										getPopupContainer={getSelectPopupContainer}
										disabled={isLoadingBreeds || breeds.length === 0}
										value={selectedBreedName}
										onChange={(value) => {
											setSelectedBreedName(value)
											if (value !== CUSTOM_BREED_VALUE) {
												setCustomBreedName('')
											}
										}}
										placeholder={isLoadingBreeds ? 'Загрузка...' : 'Выберите породу'}
										options={
											breeds.length === 0
												? []
												: [
													...breeds.map((item) => ({ value: item.name, label: item.name })),
													{ value: CUSTOM_BREED_VALUE, label: 'Другое...' },
												]
										}
									/>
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
							<label><span>Дата рождения</span><input className="app-field-input" name="birthday" type="date" required /></label>
							<label>
								<span>Пол</span>
								<Select
									className="app-field-select"
									getPopupContainer={getSelectPopupContainer}
									value={gender || undefined}
									onChange={setGender}
									placeholder="Выберите пол"
									options={[
										{ value: 'MALE', label: 'Самец' },
										{ value: 'FEMALE', label: 'Самка' },
									]}
								/>
							</label>
							<label><span>Вес (кг)</span><input className="app-field-input" name="weight" type="number" min="0.1" step="0.1" defaultValue="1" required /></label>
							<label>
								<span>Стерилизован ли ваш питомец</span>
								<Select
									className="app-field-select"
									getPopupContainer={getSelectPopupContainer}
									value={sterilized || undefined}
									onChange={setSterilized}
									placeholder="Выберите"
									options={[
										{ value: 'true', label: 'Да' },
										{ value: 'false', label: 'Нет' },
									]}
								/>
							</label>
							<label>
								<span>Чипирован ли ваш питомец</span>
								<Select
									className="app-field-select"
									getPopupContainer={getSelectPopupContainer}
									value={chipped || undefined}
									onChange={setChipped}
									placeholder="Выберите"
									options={[
										{ value: 'true', label: 'Да' },
										{ value: 'false', label: 'Нет' },
									]}
								/>
							</label>
						</div>
						<div className="add-pet-modal__actions">
							<Dialog.Close asChild>
								<button type="button" className="add-pet-modal__button add-pet-modal__button--ghost">Отмена</button>
							</Dialog.Close>
							<button type="submit" className="add-pet-modal__button add-pet-modal__button--primary" disabled={isSubmitDisabled}>
								+ Добавить питомца
							</button>
						</div>
					</form>

					<Dialog.Close asChild>
						<button type="button" className="add-pet-modal__close" aria-label="Закрыть">×</button>
					</Dialog.Close>
				</Dialog.Content>
			</Dialog.Portal>
		</Dialog.Root>
	)
}

export default AddPetModal
