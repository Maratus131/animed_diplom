import { useEffect, useState } from 'react'
import './vet-history.css'

type VetVisitDto = {
	id: string
	date: string
	vetName: string
	notes: string
	statusLabel: string
	statusTone: 'planned' | 'completed' | 'cancelled' | 'unknown'
	datetimeMs?: number
}

type VetHistoryProps = {
	visits: VetVisitDto[]
	isLoading?: boolean
	onAddVisit?: () => void
	onCancelVisit?: (visitId: string) => void | Promise<void>
}

function VetHistory({ visits, isLoading, onAddVisit, onCancelVisit }: VetHistoryProps) {
	const [currentPage, setCurrentPage] = useState(1)
	const itemsPerPage = 4

	useEffect(() => {
		setCurrentPage(1)
	}, [visits])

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
				<p className="vet-history__empty">Приемов пока нет</p>
			) : (
				<>
					<div className="vet-history__list">
						{currentVisits.map((item) => (
							<article
								className="vet-history__item"
								key={item.id}
							>
								<div className="vet-history__header">
									<p className="vet-history__date">{item.date}</p>
									<span className={`vet-history__status vet-history__status--${item.statusTone}`}>
										{item.statusLabel}
									</span>
								</div>
								<p className="vet-history__vet">{item.vetName}</p>
								{item.notes ? <p className="vet-history__notes">{item.notes}</p> : null}

								{onCancelVisit && item.statusTone === 'planned' && (item.datetimeMs ?? 0) > Date.now() ? (
									<div className="vet-history__actions">
										<button
											type="button"
											className="vet-history__cancel-button"
											onClick={() => void onCancelVisit(item.id)}
										>
											Отменить
										</button>
									</div>
								) : null}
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
