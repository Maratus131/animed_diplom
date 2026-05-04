import { useState } from 'react'
import PetGalleryModal from '../pet-gallery-modal/pet-gallery-modal'
import { applyPetImageFallback, DEFAULT_PET_IMAGE } from '../../utils/images'
import './pet-gallery.css'

type PetGalleryProps = {
	petName: string
	photos?: string[] | null
	isLoading: boolean
	onFetchPhotos: () => Promise<void> | void
	onAddPhotos: (files: File[]) => Promise<boolean> | boolean
	onDeletePhoto: (photoUrl: string) => Promise<boolean> | boolean
}

function PetGallery({
	petName,
	photos,
	isLoading,
	onFetchPhotos,
	onAddPhotos,
	onDeletePhoto,
}: PetGalleryProps) {
	const [isOpen, setIsOpen] = useState(false)
	const safePhotos = Array.isArray(photos) ? photos : []
	const galleryPhotos = [...safePhotos.slice(0, 4)]

	while (galleryPhotos.length < 4) {
		galleryPhotos.push(DEFAULT_PET_IMAGE)
	}

	const handleOpenChange = (nextOpen: boolean) => {
		setIsOpen(nextOpen)
		if (nextOpen) {
			void onFetchPhotos()
		}
	}

	return (
		<>
			<section className="pet-gallery">
				<div className="pet-gallery__heading">
					<h2 className="pet-gallery__title">Галерея</h2>
					<span className="pet-gallery__meta">
						{safePhotos.length > 0 ? `${safePhotos.length} фото` : 'Пока без фото'}
					</span>
				</div>

				<button
					className="pet-gallery__trigger"
					type="button"
					onClick={() => handleOpenChange(true)}
				>
					<div className="pet-gallery__grid">
						{galleryPhotos.map((photo, index) => (
							<img
								className={`pet-gallery__image ${safePhotos[index] ? '' : 'pet-gallery__image--placeholder'}`}
								src={photo}
								alt={`Фото питомца ${index + 1}`}
								key={`${photo}-${index}`}
								onError={applyPetImageFallback}
							/>
						))}
					</div>
					<div className="pet-gallery__overlay">
						<span>Открыть</span>
					</div>
				</button>
			</section>

			<PetGalleryModal
				open={isOpen}
				onOpenChange={handleOpenChange}
				petName={petName}
				photos={safePhotos}
				isLoading={isLoading}
				onAddPhotos={onAddPhotos}
				onDeletePhoto={onDeletePhoto}
			/>
		</>
	)
}

export default PetGallery

