import { useState } from 'react'
import './vet-history.css'

type VetVisitDto = {
	date: string
	visitType: string
	vetName: string
	notes: string
}

type VetHistoryProps = {
	visits: VetVisitDto[]
	isLoading?: boolean
	onAddVisit?: () => void
}

function VetHistory({ visits, isLoading, onAddVisit }: VetHistoryProps) {
	const [currentPage, setCurrentPage] = useState(1)
	const itemsPerPage = 4

	const lastItemIndex = currentPage * itemsPerPage
	const firstItemIndex = lastItemIndex - itemsPerPage
	const currentVisits = visits?.slice(firstItemIndex, lastItemIndex)

	const totalPages = Math.ceil((visits?.length || 0) / itemsPerPage)

	const handlePrevPage = () => setCurrentPage((prev) => Math.max(prev - 1, 1))
	const handleNextPage = () => setCurrentPage((prev) => Math.min(prev + 1, totalPages))

	return (
		<section className="vet-history">
			{onAddVisit && (
				<button className="vet-history__add-button" type="button" onClick={onAddVisit}>
					Добавить визит к врачу
				</button>
			)}

			{isLoading ? (
				<p>Загрузка...</p>
			) : visits?.length === 0 ? (
				<p className="vet-history__empty">История посещений врачей отсутствует</p>
			) : (
				<>
					<div className="vet-history__list">
						{currentVisits.map((item) => (
							<article
								className="vet-history__item"
								key={`${item.date}-${item.vetName.slice(0, 20)}`}
							>
								<p className="vet-history__date">{item.date}</p>
								<p className="vet-history__type">{item.visitType}</p>
								<p className="vet-history__vet">{item.vetName}</p>
								<p className="vet-history__notes">{item.notes}</p>
							</article>
						))}
					</div>

					{totalPages > 1 && (
						<div className="vet-history__pagination">
							<button
								onClick={handlePrevPage}
								disabled={currentPage === 1}
								className="vet-history__pagination-button"
							>
								← Назад
							</button>
							<span className="vet-history__pagination-info">
								{currentPage} / {totalPages}
							</span>
							<button
								onClick={handleNextPage}
								disabled={currentPage === totalPages}
								className="vet-history__pagination-button"
							>
								Вперед →
							</button>
						</div>
					)}
				</>
			)}
		</section>
	)
}

export default VetHistory
