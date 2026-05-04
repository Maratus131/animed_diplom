import * as Dialog from '@radix-ui/react-dialog'
import { ChangeEvent, useEffect, useState } from 'react'
import { applyPetImageFallback } from '../../utils/images'
import './pet-gallery-modal.css'

type PetGalleryModalProps = {
	open: boolean
	onOpenChange: (open: boolean) => void
	petName: string
	photos: string[]
	isLoading: boolean
	onAddPhotos: (files: File[]) => Promise<boolean> | boolean
	onDeletePhoto: (photoUrl: string) => Promise<boolean> | boolean
}

function PetGalleryModal({
	open,
	onOpenChange,
	petName,
	photos,
	isLoading,
	onAddPhotos,
	onDeletePhoto,
}: PetGalleryModalProps) {
	const [selectedPhotoUrl, setSelectedPhotoUrl] = useState<string | null>(null)

	useEffect(() => {
		if (!open) {
			setSelectedPhotoUrl(null)
			return
		}

		if (selectedPhotoUrl && !photos.includes(selectedPhotoUrl)) {
			setSelectedPhotoUrl(null)
		}
	}, [open, photos, selectedPhotoUrl])

	const handleAddPhotos = async (evt: ChangeEvent<HTMLInputElement>) => {
		const nextFiles = Array.from(evt.target.files ?? [])
		evt.target.value = ''

		if (nextFiles.length === 0) {
			return
		}

		await onAddPhotos(nextFiles)
	}

	const handleDeletePhoto = async () => {
		if (!selectedPhotoUrl) {
			return
		}

		const isDeleted = await onDeletePhoto(selectedPhotoUrl)
		if (isDeleted) {
			setSelectedPhotoUrl(null)
		}
	}

	return (
		<Dialog.Root open={open} onOpenChange={onOpenChange}>
			<Dialog.Portal>
				<Dialog.Overlay className="pet-gallery-modal__overlay" />
				<Dialog.Content className="pet-gallery-modal__content">
					<div className="pet-gallery-modal__header">
						<div>
							<Dialog.Title className="pet-gallery-modal__title">
								Галерея питомца
							</Dialog.Title>
							<Dialog.Description className="pet-gallery-modal__description">
								Нажмите на фото, чтобы открыть его в полном размере
							</Dialog.Description>
						</div>

						<Dialog.Close asChild>
							<button
								type="button"
								className="pet-gallery-modal__close"
								aria-label="Закрыть"
							>
								x
							</button>
						</Dialog.Close>
					</div>

					<div className="pet-gallery-modal__body">
						{photos.length > 0 ? (
							<div className="pet-gallery-modal__grid">
								{photos.map((photo, index) => (
									<button
										type="button"
										key={`${photo}-${index}`}
										className="pet-gallery-modal__thumb"
										onClick={() => setSelectedPhotoUrl(photo)}
										disabled={isLoading}
									>
										<img src={photo} alt={`Фото питомца ${index + 1}`} onError={applyPetImageFallback} />
									</button>
								))}
							</div>
						) : (
							<div className="pet-gallery-modal__empty">
								<p>Фотографий пока нет</p>
								<span>Добавьте первое фото питомца ниже</span>
							</div>
						)}
					</div>

					<label
						className={`pet-gallery-modal__add ${isLoading ? 'pet-gallery-modal__add--disabled' : ''}`}
					>
						<input
							type="file"
							accept="image/*"
							multiple
							onChange={handleAddPhotos}
							disabled={isLoading}
						/>
						<span>{isLoading ? 'Загрузка...' : 'Добавить фотографию'}</span>
					</label>

					{selectedPhotoUrl && (
						<div className="pet-gallery-modal__preview">
							<div className="pet-gallery-modal__preview-card">
								<button
									type="button"
									className="pet-gallery-modal__preview-close"
									aria-label="Закрыть фото"
									onClick={() => setSelectedPhotoUrl(null)}
								>
									x
								</button>

								<img
									className="pet-gallery-modal__preview-image"
									src={selectedPhotoUrl}
									alt={`Фото питомца ${petName}`}
									onError={applyPetImageFallback}
								/>

								<div className="pet-gallery-modal__preview-actions">
									<button
										type="button"
										className="pet-gallery-modal__preview-button pet-gallery-modal__preview-button--ghost"
										onClick={() => setSelectedPhotoUrl(null)}
									>
										Закрыть
									</button>
									<button
										type="button"
										className="pet-gallery-modal__preview-button pet-gallery-modal__preview-button--danger"
										onClick={handleDeletePhoto}
										disabled={isLoading}
									>
										Удалить фото
									</button>
								</div>
							</div>
						</div>
					)}
				</Dialog.Content>
			</Dialog.Portal>
		</Dialog.Root>
	)
}

export default PetGalleryModal

