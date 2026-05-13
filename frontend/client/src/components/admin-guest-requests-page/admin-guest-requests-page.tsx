import { Navigate } from 'react-router-dom'
import { useEffect, useMemo, useState, type ChangeEvent } from 'react'
import AdminShell from '../admin-panel/admin-shell/admin-shell'
import LoadingSpinner from '../loading-spinner/loading-spinner'
import { AppRoute } from '../../const'
import { useAppDispatch, useAppSelector } from '../../hooks'
import {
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

function AdminGuestRequestsPage() {
	const dispatch = useAppDispatch()
	const user = useAppSelector(getUserData)
	const requests = useAppSelector(getGuestAppointmentRequests)
	const isLoading = useAppSelector(getGuestAppointmentRequestsLoading)
	const [commentDrafts, setCommentDrafts] = useState<Record<string, string>>({})
	const [processingRequestId, setProcessingRequestId] = useState<string | null>(null)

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
		if (processingRequestId) {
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
					) : (
						<div className="admin-guest-requests-page__list">
							{requests.map((request) => {
								const isProcessed = request.status === 'PROCESSED'
								const commentValue = commentDrafts[request.id] ?? request.admin_comment ?? ''
								const isProcessing = processingRequestId === request.id

								return (
									<article
										key={request.id}
										className={`admin-guest-requests-page__card${isProcessed ? ' admin-guest-requests-page__card--processed' : ''}`}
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
											</div>
										</div>

										<label className="admin-guest-requests-page__comment">
											<span>Комментарий администратора</span>
											<textarea
												className="app-field-textarea"
												value={commentValue}
												onChange={handleCommentChange(request.id)}
												placeholder="Например: перезвонили, предложили ближайшее свободное время"
												disabled={isProcessed}
												rows={3}
											/>
										</label>

										<div className="admin-guest-requests-page__actions">
											{isProcessed ? (
												<span className="admin-guest-requests-page__processed-text">Заявка уже обработана</span>
											) : (
												<button
													className="admin-page__button admin-page__button--primary"
													type="button"
													onClick={() => handleProcessRequest(request)}
													disabled={Boolean(processingRequestId)}
												>
													{isProcessing ? 'Сохранение...' : 'Обработано'}
												</button>
											)}
										</div>
									</article>
								)
							})}
						</div>
					)}
				</section>
			</AdminShell>
		</div>
	)
}

export default AdminGuestRequestsPage
