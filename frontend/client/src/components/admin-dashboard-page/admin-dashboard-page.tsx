import { Navigate } from 'react-router-dom'
import { useEffect, useMemo } from 'react'
import AdminShell from '../admin-panel/admin-shell/admin-shell'
import LoadingSpinner from '../loading-spinner/loading-spinner'
import { AppRoute } from '../../const'
import { useAppDispatch, useAppSelector } from '../../hooks'
import { fetchAdminDashboardStatsAction } from '../../store/api-actions'
import { getAdminDashboardStats, getAdminDashboardStatsLoading, getUserData } from '../../store/selectors'
import { isAdminUser } from '../../utils/routing'
import './admin-dashboard-page.css'

const STATUS_LABELS: Record<string, string> = {
	NEW: 'Новые',
	CONFIRMED: 'Подтверждённые',
	COMPLETED: 'Завершённые',
	NO_SHOW: 'Неявки',
	CANCELLED: 'Отменённые',
}

function AdminDashboardPage() {
	const dispatch = useAppDispatch()
	const user = useAppSelector(getUserData)
	const stats = useAppSelector(getAdminDashboardStats)
	const isLoading = useAppSelector(getAdminDashboardStatsLoading)

	useEffect(() => {
		if (!isAdminUser(user)) {
			return
		}

		dispatch(fetchAdminDashboardStatsAction())
	}, [dispatch, user])

	const completionRate = useMemo(() => {
		if (!stats || stats.appointments_this_month === 0) {
			return 0
		}

		return Math.round((stats.completed_this_month / stats.appointments_this_month) * 100)
	}, [stats])

	if (!user || (isLoading && !stats)) {
		return <LoadingSpinner />
	}

	if (!isAdminUser(user)) {
		return <Navigate to={AppRoute.Profile} />
	}

	return (
		<div className="admin-dashboard-page">
			<AdminShell
				title="Статистика"
				subtitle="Сводка по посещаемости, статусам записей и нагрузке врачей за текущий месяц."
			>
				{!stats ? (
					<section className="admin-dashboard-page__empty">
						<h2>Статистика недоступна</h2>
						<p>Не удалось загрузить данные для административного обзора.</p>
					</section>
				) : (
					<>
						<section className="admin-dashboard-page__summary-grid" aria-label="Ключевые показатели клиники">
							<article className="admin-dashboard-page__card">
								<span className="admin-dashboard-page__card-label">Клиенты</span>
								<strong className="admin-dashboard-page__card-value">{stats.total_clients}</strong>
							</article>
							<article className="admin-dashboard-page__card">
								<span className="admin-dashboard-page__card-label">Питомцы</span>
								<strong className="admin-dashboard-page__card-value">{stats.total_pets}</strong>
							</article>
							<article className="admin-dashboard-page__card">
								<span className="admin-dashboard-page__card-label">Врачи</span>
								<strong className="admin-dashboard-page__card-value">{stats.total_doctors}</strong>
							</article>
							<article className="admin-dashboard-page__card">
								<span className="admin-dashboard-page__card-label">Услуги</span>
								<strong className="admin-dashboard-page__card-value">{stats.total_services}</strong>
							</article>
						</section>

						<section className="admin-dashboard-page__summary-grid" aria-label="Статистика записей">
							<article className="admin-dashboard-page__card admin-dashboard-page__card--accent">
								<span className="admin-dashboard-page__card-label">Всего записей</span>
								<strong className="admin-dashboard-page__card-value">{stats.total_appointments}</strong>
							</article>
							<article className="admin-dashboard-page__card">
								<span className="admin-dashboard-page__card-label">Активные записи</span>
								<strong className="admin-dashboard-page__card-value">{stats.scheduled_appointments}</strong>
							</article>
							<article className="admin-dashboard-page__card">
								<span className="admin-dashboard-page__card-label">Завершённые</span>
								<strong className="admin-dashboard-page__card-value">{stats.completed_appointments}</strong>
							</article>
							<article className="admin-dashboard-page__card">
								<span className="admin-dashboard-page__card-label">Отменённые</span>
								<strong className="admin-dashboard-page__card-value">{stats.cancelled_appointments}</strong>
							</article>
						</section>

						<section className="admin-dashboard-page__layout">
							<article className="admin-dashboard-page__panel">
								<h2 className="admin-dashboard-page__panel-title">Посещаемость за месяц</h2>
								<div className="admin-dashboard-page__month-grid">
									<div className="admin-dashboard-page__metric">
										<span>Записей за месяц</span>
										<strong>{stats.appointments_this_month}</strong>
									</div>
									<div className="admin-dashboard-page__metric">
										<span>Завершено</span>
										<strong>{stats.completed_this_month}</strong>
									</div>
									<div className="admin-dashboard-page__metric">
										<span>Отменено</span>
										<strong>{stats.cancelled_this_month}</strong>
									</div>
									<div className="admin-dashboard-page__metric">
										<span>Доля завершения</span>
										<strong>{completionRate}%</strong>
									</div>
								</div>
							</article>

							<article className="admin-dashboard-page__panel">
								<h2 className="admin-dashboard-page__panel-title">Статусы записей</h2>
								<div className="admin-dashboard-page__status-list">
									{stats.status_breakdown.map((item) => (
										<div key={item.status} className="admin-dashboard-page__status-row">
											<span>{STATUS_LABELS[item.status] ?? item.status}</span>
											<strong>{item.count}</strong>
										</div>
									))}
								</div>
							</article>
						</section>

						<section className="admin-dashboard-page__panel" aria-label="Топ врачей по завершённым приёмам">
							<h2 className="admin-dashboard-page__panel-title">Врачи с наибольшей посещаемостью за месяц</h2>
							{stats.top_doctors.length === 0 ? (
								<p className="admin-dashboard-page__empty-text">Завершённых приёмов за текущий месяц пока нет.</p>
							) : (
								<div className="admin-dashboard-page__doctor-list">
									{stats.top_doctors.map((doctor, index) => (
										<div key={doctor.doctor_id} className="admin-dashboard-page__doctor-row">
											<div className="admin-dashboard-page__doctor-rank">{index + 1}</div>
											<div className="admin-dashboard-page__doctor-meta">
												<strong>{doctor.doctor_name}</strong>
												<span>Завершённых приёмов: {doctor.completed_appointments}</span>
											</div>
										</div>
									))}
								</div>
							)}
						</section>
					</>
				)}
			</AdminShell>
		</div>
	)
}

export default AdminDashboardPage
