import { DatePicker, Pagination } from 'antd'
import dayjs, { type Dayjs } from 'dayjs'
import { Navigate } from 'react-router-dom'
import { useEffect, useMemo, useState, type ChangeEvent } from 'react'
import AdminShell from '../admin-panel/admin-shell/admin-shell'
import LoadingSpinner from '../loading-spinner/loading-spinner'
import { AppRoute } from '../../const'
import { useAppDispatch, useAppSelector } from '../../hooks'
import {
	deleteGuestAppointmentRequestAction,
	fetchGuestAppointmentRequestsAction,
	processGuestAppointmentRequestAction,
} from '../../store/api-actions'
import {
	getGuestAppointmentRequests,
	getGuestAppointmentRequestsLoading,
	getUserData,
} from '../../store/selectors'
import type { GuestAppointmentRequestDto } from '../../types/guest-appointment-request'
import { formatDateTimeLong } from '../../utils/date'
import { isAdminUser } from '../../utils/routing'
import './admin-guest-requests-page.css'

const STATUS_LABELS: Record<GuestAppointmentRequestDto['status'], string> = {
	NEW: 'Новая',
	PROCESSED: 'Обработано',
}

function getDateKey(value: string) {
	return dayjs(value).format('YYYY-MM-DD')
}

function AdminGuestRequestsPage() {
	const dispatch = useAppDispatch()
	const user = useAppSelector(getUserData)
	const requests = useAppSelector(getGuestAppointmentRequests)
	const isLoading = useAppSelector(getGuestAppointmentRequestsLoading)
	const [commentDrafts, setCommentDrafts] = useState<Record<string, string>>({})
	const [processingRequestId, setProcessingRequestId] = useState<string | null>(null)
	const [deletingRequestId, setDeletingRequestId] = useState<string | null>(null)
	const [archiveDate, setArchiveDate] = useState('')
	const [archivePage, setArchivePage] = useState(1)
	const archiveItemsPerPage = 4

	useEffect(() => {
		if (!isAdminUser(user)) {
			return
		}

		dispatch(fetchGuestAppointmentRequestsAction())
	}, [dispatch, user])

	const newRequestsCount = useMemo(
		() => requests.filter((request) => request.status === 'NEW').length,
		[requests],
	)

	const processedRequestsCount = requests.length - newRequestsCount
	const newRequests = useMemo(
		() => requests
			.filter((request) => request.status === 'NEW')
			.sort((left, right) => new Date(right.created_at).getTime() - new Date(left.created_at).getTime()),
		[requests],
	)
	const processedRequests = useMemo(
		() => requests
			.filter((request) => request.status === 'PROCESSED')
			.sort((left, right) => new Date(right.created_at).getTime() - new Date(left.created_at).getTime()),
		[requests],
	)
	const processedDatesSet = useMemo(
		() => new Set(processedRequests.map((request) => getDateKey(request.created_at))),
		[processedRequests],
	)
	const archiveRequestsByDate = useMemo(
		() => archiveDate
			? processedRequests.filter((request) => getDateKey(request.created_at) === archiveDate)
			: processedRequests,
		[archiveDate, processedRequests],
	)
	const archiveTotalPages = Math.ceil(archiveRequestsByDate.length / archiveItemsPerPage)
	const archiveLastItemIndex = archivePage * archiveItemsPerPage
	const archiveFirstItemIndex = archiveLastItemIndex - archiveItemsPerPage
	const currentArchiveRequests = archiveRequestsByDate.slice(archiveFirstItemIndex, archiveLastItemIndex)

	useEffect(() => {
		if (processedRequests.length === 0) {
			setArchiveDate('')
			return
		}

		if (archiveDate && processedDatesSet.has(archiveDate)) {
			return
		}

		setArchiveDate(getDateKey(processedRequests[0].created_at))
	}, [archiveDate, processedDatesSet, processedRequests])

	useEffect(() => {
		setArchivePage(1)
	}, [archiveDate, processedRequests])

	if (!user || (isLoading && requests.length === 0)) {
		return <LoadingSpinner />
	}

	if (!isAdminUser(user)) {
		return <Navigate to={AppRoute.Profile} />
	}

	const handleCommentChange = (requestId: string) => (evt: ChangeEvent<HTMLTextAreaElement>) => {
		setCommentDrafts((prev) => ({
			...prev,
			[requestId]: evt.target.value,
		}))
	}

	const handleProcessRequest = async (request: GuestAppointmentRequestDto) => {
		if (processingRequestId || deletingRequestId) {
			return
		}

		setProcessingRequestId(request.id)
		const resultAction = await dispatch(processGuestAppointmentRequestAction({
			requestId: request.id,
			adminComment: commentDrafts[request.id] ?? request.admin_comment ?? '',
		}))
		setProcessingRequestId(null)

		if (!processGuestAppointmentRequestAction.fulfilled.match(resultAction)) {
			return
		}

		setCommentDrafts((prev) => {
			const nextDrafts = { ...prev }
			delete nextDrafts[request.id]
			return nextDrafts
		})
	}

	const handleDeleteRequest = async (request: GuestAppointmentRequestDto) => {
		if (processingRequestId || deletingRequestId) {
			return
		}

		setDeletingRequestId(request.id)
		const resultAction = await dispatch(deleteGuestAppointmentRequestAction({ requestId: request.id }))
		setDeletingRequestId(null)

		if (!deleteGuestAppointmentRequestAction.fulfilled.match(resultAction)) {
			return
		}

		setCommentDrafts((prev) => {
			const nextDrafts = { ...prev }
			delete nextDrafts[request.id]
			return nextDrafts
		})
	}

	return (
		<div className="admin-guest-requests-page">
			<AdminShell
				title="Заявки"
				subtitle="Гостевые заявки от пользователей без аккаунта. Администратор связывается с клиентом и отмечает обращение как обработанное."
			>
				<section className="admin-guest-requests-page__summary" aria-label="Сводка по заявкам">
					<article className="admin-guest-requests-page__summary-card">
						<span>Новые</span>
						<strong>{newRequestsCount}</strong>
					</article>
					<article className="admin-guest-requests-page__summary-card">
						<span>Обработанные</span>
						<strong>{processedRequestsCount}</strong>
					</article>
					<article className="admin-guest-requests-page__summary-card">
						<span>Всего</span>
						<strong>{requests.length}</strong>
					</article>
				</section>

				<section className="admin-guest-requests-page__panel">
					<div className="admin-guest-requests-page__panel-head">
						<div>
							<h2>Список заявок</h2>
							<p>Заявки появляются после формы на главной странице или после рекомендации чат-бота для гостя.</p>
						</div>
						<button
							className="admin-page__button admin-page__button--ghost"
							type="button"
							onClick={() => dispatch(fetchGuestAppointmentRequestsAction())}
							disabled={isLoading}
						>
							{isLoading ? 'Обновление...' : 'Обновить'}
						</button>
					</div>

					{requests.length === 0 ? (
						<div className="admin-guest-requests-page__empty">
							<h3>Заявок пока нет</h3>
							<p>Когда гость оставит имя и телефон, обращение появится в этом списке.</p>
						</div>
					) : newRequests.length === 0 ? (
						<div className="admin-guest-requests-page__empty">
							<h3>Новых заявок нет</h3>
							<p>Обработанные обращения перенесены в архив ниже.</p>
						</div>
					) : (
						<div className="admin-guest-requests-page__list">
							{newRequests.map((request) => {
								const commentValue = commentDrafts[request.id] ?? request.admin_comment ?? ''
								const isProcessing = processingRequestId === request.id
								const isDeleting = deletingRequestId === request.id

								return (
									<article
										key={request.id}
										className="admin-guest-requests-page__card"
									>
										<div className="admin-guest-requests-page__card-main">
											<div>
												<div className="admin-guest-requests-page__person">
													<strong>{request.full_name}</strong>
													<span className={`admin-guest-requests-page__badge admin-guest-requests-page__badge--${request.status.toLowerCase()}`}>
														{STATUS_LABELS[request.status] ?? request.status}
													</span>
												</div>
												<p className="admin-guest-requests-page__meta">
													{request.phone_number} · {formatDateTimeLong(request.created_at)}
												</p>
												{request.chat_summary ? (
													<p className="admin-guest-requests-page__chat-summary">{request.chat_summary}</p>
												) : null}
											</div>
										</div>

										<label className="admin-guest-requests-page__comment">
											<span>Комментарий администратора</span>
											<textarea
												className="app-field-textarea"
												value={commentValue}
												onChange={handleCommentChange(request.id)}
												placeholder="Например: перезвонили, предложили ближайшее свободное время"
												rows={3}
											/>
										</label>

										<div className="admin-guest-requests-page__actions">
											<button
												className="admin-page__button admin-page__button--ghost"
												type="button"
												onClick={() => handleDeleteRequest(request)}
												disabled={Boolean(processingRequestId || deletingRequestId)}
											>
												{isDeleting ? 'Удаление...' : 'Удалить заявку'}
											</button>
											<button
												className="admin-page__button admin-page__button--primary"
												type="button"
												onClick={() => handleProcessRequest(request)}
												disabled={Boolean(processingRequestId || deletingRequestId)}
											>
												{isProcessing ? 'Сохранение...' : 'Обработано'}
											</button>
										</div>
									</article>
								)
							})}
						</div>
					)}
				</section>

				<section className="admin-guest-requests-page__panel">
					<div className="admin-guest-requests-page__panel-head">
						<div>
							<h2>Архив обработанных заявок</h2>
							<p>Выберите дату в календаре, чтобы посмотреть обработанные обращения за конкретный день.</p>
						</div>
						<DatePicker
							value={archiveDate ? dayjs(archiveDate, 'YYYY-MM-DD') : null}
							onChange={(date) => setArchiveDate(date ? date.format('YYYY-MM-DD') : '')}
							format="DD.MM.YYYY"
							className="admin-guest-requests-page__date-picker app-field-date"
							allowClear={false}
							disabled={processedRequests.length === 0}
							cellRender={(current: Dayjs, info) => {
								if (info.type !== 'date') {
									return info.originNode
								}

								if (!processedDatesSet.has(current.format('YYYY-MM-DD'))) {
									return info.originNode
								}

								return (
									<div className="admin-guest-requests-page__calendar-cell">
										{info.originNode}
										<span className="admin-guest-requests-page__calendar-dot" />
									</div>
								)
							}}
						/>
					</div>

					{processedRequests.length === 0 ? (
						<div className="admin-guest-requests-page__empty">
							<h3>Архив пока пуст</h3>
							<p>После обработки заявки будут попадать сюда.</p>
						</div>
					) : archiveRequestsByDate.length === 0 ? (
						<div className="admin-guest-requests-page__empty">
							<h3>За выбранную дату заявок нет</h3>
							<p>Выберите день, отмеченный точкой в календаре.</p>
						</div>
					) : (
						<>
							<div className="admin-guest-requests-page__list">
								{currentArchiveRequests.map((request) => (
									<article key={request.id} className="admin-guest-requests-page__card admin-guest-requests-page__card--processed">
										<div className="admin-guest-requests-page__person">
											<strong>{request.full_name}</strong>
											<span className="admin-guest-requests-page__badge admin-guest-requests-page__badge--processed">
												{STATUS_LABELS[request.status] ?? request.status}
											</span>
										</div>
										<p className="admin-guest-requests-page__meta">
											{request.phone_number} · {formatDateTimeLong(request.created_at)}
										</p>
										{request.chat_summary ? (
											<p className="admin-guest-requests-page__chat-summary">{request.chat_summary}</p>
										) : null}
										{request.admin_comment ? (
											<p className="admin-guest-requests-page__archive-comment">{request.admin_comment}</p>
										) : null}
									</article>
								))}
							</div>

							{archiveTotalPages > 1 ? (
								<div className="admin-guest-requests-page__pagination">
									<Pagination
										current={archivePage}
										total={archiveRequestsByDate.length}
										pageSize={archiveItemsPerPage}
										onChange={setArchivePage}
										showSizeChanger={false}
									/>
								</div>
							) : null}
						</>
					)}
				</section>
			</AdminShell>
		</div>
	)
}

export default AdminGuestRequestsPage
