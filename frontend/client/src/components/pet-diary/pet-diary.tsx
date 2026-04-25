import { useEffect, useMemo, useState } from 'react'
import { Pagination, Select } from 'antd'
import { DiaryNoteDto } from '../../types/pet-info'
import { formatDateLong } from '../../utils/date'
import './pet-diary.css'

type PetDiaryProps = {
	notes: DiaryNoteDto[]
	isLoading?: boolean
	onAddDiaryNote: () => void
}

type SortOrder = 'desc' | 'asc'

function sortDiaryNotes(notes: DiaryNoteDto[], order: SortOrder) {
	return [...notes].sort((left, right) => {
		const leftTime = new Date(left.date).getTime()
		const rightTime = new Date(right.date).getTime()

		if (Number.isNaN(leftTime) || Number.isNaN(rightTime)) {
			return 0
		}

		return order === 'desc' ? rightTime - leftTime : leftTime - rightTime
	})
}

function PetDiary({ notes, isLoading, onAddDiaryNote }: PetDiaryProps) {
	const [currentPage, setCurrentPage] = useState(1)
	const [sortOrder, setSortOrder] = useState<SortOrder>('desc')
	const itemsPerPage = 4
	const sortedNotes = useMemo(() => sortDiaryNotes(notes ?? [], sortOrder), [notes, sortOrder])
	const totalNotes = sortedNotes.length
	const lastItemIndex = currentPage * itemsPerPage
	const firstItemIndex = lastItemIndex - itemsPerPage
	const currentNotes = sortedNotes.slice(firstItemIndex, lastItemIndex)
	const totalPages = Math.ceil(totalNotes / itemsPerPage)

	useEffect(() => {
		setCurrentPage(1)
	}, [notes, sortOrder])

	return (
		<section className="pet-diary">
			<div className="pet-diary__header">
				<h2 className="pet-diary__title">Личный дневник</h2>
				<div className="pet-diary__sort-wrap">
					<Select
						className="app-field-select pet-diary__sort"
						value={sortOrder}
						onChange={(value) => setSortOrder(value as SortOrder)}
						aria-label="Сортировка записей"
						options={[
							{ value: 'desc', label: 'По дате (новые)' },
							{ value: 'asc', label: 'По дате (старые)' },
						]}
					/>
				</div>
			</div>

			<div className="pet-diary__list">
				<button
					className="pet-diary__item pet-diary__item--new"
					type="button"
					onClick={onAddDiaryNote}
				>
					<span className="pet-diary__new-icon" aria-hidden="true">
						+
					</span>
					<span className="pet-diary__new-content">
						<span className="pet-diary__new-title">Новая запись</span>
						<span className="pet-diary__new-subtitle">Нажмите, чтобы добавить запись</span>
					</span>
				</button>

				{isLoading ? (
					<p className="pet-diary__status">Загрузка...</p>
				) : currentNotes.length > 0 ? (
					currentNotes.map((item) => (
						<article
							className="pet-diary__item"
							key={`${item.date}-${item.note.slice(0, 32)}`}
						>
							<p className="pet-diary__date">{formatDateLong(item.date)}</p>
							<p className="pet-diary__text">{item.note}</p>
						</article>
					))
				) : (
					<p className="pet-diary__empty">Записей в дневнике пока нет</p>
				)}
			</div>

			{totalPages > 1 && (
				<div className="pet-diary__pagination">
					<Pagination
						current={currentPage}
						total={totalNotes}
						pageSize={itemsPerPage}
						onChange={setCurrentPage}
						showSizeChanger={false}
					/>
				</div>
			)}
		</section>
	)
}

export default PetDiary
