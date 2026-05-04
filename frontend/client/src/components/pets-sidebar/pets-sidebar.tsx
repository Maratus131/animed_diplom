import { PetDtoResponse } from '../../types/pet-info'
import { applyPetImageFallback, DEFAULT_PET_IMAGE } from '../../utils/images'
import './pets-sidebar.css'

type PetsSidebarProps = {
	pets: PetDtoResponse[]
	selectedPetId: string | null
	onSelectPet: (petId: string) => void
	onAddPet: () => void
}

function PetsSidebar({ pets, selectedPetId, onSelectPet, onAddPet }: PetsSidebarProps) {
	const selectedPet = pets.find((pet) => pet.id === selectedPetId)
	const activeAvatarUrl = selectedPet?.avatarUrl || DEFAULT_PET_IMAGE

	return (
		<aside className="pets-sidebar">
			<div className="pets-sidebar__avatar-wrap">
				<img
					className="pets-sidebar__avatar"
					src={activeAvatarUrl}
					alt="Аватар питомца"
					onError={applyPetImageFallback}
				/>
			</div>

			{pets.length > 0 ? (
				<ul className="pets-sidebar__list">
					{pets
						.filter((pet) => pet.id !== selectedPetId)
						.map((pet) => (
							<li key={pet.id}>
								<button
									className={`pets-sidebar__item ${selectedPetId === pet.id ? 'pets-sidebar__item--active' : ''}`}
									type="button"
									onClick={() => onSelectPet(pet.id)}
								>
									<img
										className="pets-sidebar__item-image"
										src={pet.avatarUrl || DEFAULT_PET_IMAGE}
										alt={pet.petName}
										onError={applyPetImageFallback}
									/>
									<span className="pets-sidebar__item-content">
										<span className="pets-sidebar__item-name">{pet.petName}</span>
										<span className="pets-sidebar__item-meta">{pet.breedName || 'Порода не указана'}</span>
									</span>
								</button>
							</li>
						))}
				</ul>
			) : (
				<p className="pets-sidebar__empty">Питомцев пока нет</p>
			)}

			<button className="pets-sidebar__add-button" type="button" onClick={onAddPet}>
				+ Добавить питомца
			</button>
		</aside>
	)
}

export default PetsSidebar

