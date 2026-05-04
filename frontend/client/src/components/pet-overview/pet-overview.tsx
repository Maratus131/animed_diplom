import { PetDtoResponse } from '../../types/pet-info'
import { formatDateShort } from '../../utils/date'
import './pet-overview.css'

type PetOverviewProps = {
	pet: PetDtoResponse
	onEditPet: () => void
}

export const GenderMap: Record<string, string> = {
	MALE: 'Самец',
	FEMALE: 'Самка',
}

const DASH = '—'

function PetOverview({ pet, onEditPet }: PetOverviewProps) {
	return (
		<section className="pet-overview">
			<div className="pet-overview__header">
				<div className="pet-overview__heading">
					<h1 className="pet-overview__name">{pet.petName}</h1>
					<p className="pet-overview__subtitle">
						{pet.breedName ? `${pet.breedName}` : 'Порода не указана'}
					</p>
				</div>

				<button className="pet-overview__edit-button" type="button" onClick={onEditPet}>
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
			</div>

			<div className="pet-overview__card">
				<h2 className="pet-overview__card-title">Информация о питомце</h2>
				<p>Дата рождения: {formatDateShort(pet.birthday)}</p>
				<p>Пол: {GenderMap[pet.gender] || pet.gender}</p>
				<p>Стерилизован: {pet.sterilized ? 'да' : 'нет'}</p>
				<p>Вес: {pet.weight ? `${pet.weight} кг` : DASH}</p>
				<p>Чип: {pet.chipped ? 'установлен' : 'не установлен'}</p>
			</div>
		</section>
	)
}

export default PetOverview

