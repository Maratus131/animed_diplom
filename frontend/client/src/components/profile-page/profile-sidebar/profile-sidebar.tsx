import './profile-sidebar.css'

type PetVisitStat = {
	petId: string
	petName: string
	visitsCount: number
}

type ProfileSidebarProps = {
	fullName: string
	login: string
	isDoctor: boolean
	avatarUrl?: string | null
	doctorMonthlyAppointmentsCount: string
	petVisitStats: PetVisitStat[]
	monthlyLabel: string
	totalMonthlyVisits: number
}

function ProfileSidebar({
	fullName,
	login,
	isDoctor,
	avatarUrl,
	doctorMonthlyAppointmentsCount,
	petVisitStats,
	monthlyLabel,
	totalMonthlyVisits,
}: ProfileSidebarProps) {
	const maxVisits = petVisitStats.reduce(
		(currentMax, currentStat) => Math.max(currentMax, currentStat.visitsCount),
		0,
	)

	return (
		<div className="profile-sidebar">
			<section className="profile-sidebar__card" aria-label="Карточка профиля">
				<div className="profile-sidebar__avatar" aria-hidden="true">
					{avatarUrl ? (
						<img className="profile-sidebar__avatar-image" src={avatarUrl} alt="" />
					) : (
						<div className="profile-sidebar__avatar-inner">
							<svg
								className="profile-sidebar__avatar-icon"
								viewBox="0 0 24 24"
								fill="none"
								xmlns="http://www.w3.org/2000/svg"
							>
								{isDoctor ? (
									<>
										<path d="M7 21h10" />
										<path d="M8 21v-7a4 4 0 0 1 8 0v7" />
										<path d="M9 5a3 3 0 0 1 6 0v3H9V5Z" />
										<path d="M12 11v6" />
										<path d="M9 14h6" />
										<path d="M5 10h14" />
									</>
								) : (
									<>
										<path d="M12 10a4 4 0 1 0 0-8 4 4 0 0 0 0 8Z" />
										<path d="M5 19a7 7 0 0 1 14 0" />
									</>
								)}
							</svg>
						</div>
					)}
				</div>

				<div className="profile-sidebar__name">{fullName}</div>
				{!isDoctor && <div className="profile-sidebar__login">{login}</div>}
			</section>

			{!isDoctor && (
				<section className="profile-sidebar__stats" aria-label="Статистика посещений">
					<h2 className="profile-sidebar__stats-title">Статистика питомцев</h2>
					<p className="profile-sidebar__stats-subtitle">
						Приемы за {monthlyLabel}: <b>{totalMonthlyVisits}</b>
					</p>

					{petVisitStats.length === 0 ? (
						<p className="profile-sidebar__stats-empty">
							Добавьте питомца, чтобы видеть статистику посещений.
						</p>
					) : (
						<div className="profile-sidebar__bars">
							{petVisitStats.map((stat) => {
								const widthPercent =
									maxVisits > 0
										? Math.max((stat.visitsCount / maxVisits) * 100, stat.visitsCount > 0 ? 8 : 0)
										: 0

								return (
									<div key={stat.petId} className="profile-sidebar__bar-row">
										<div className="profile-sidebar__bar-head">
											<span className="profile-sidebar__bar-name">{stat.petName}</span>
											<span className="profile-sidebar__bar-value">{stat.visitsCount}</span>
										</div>
										<div className="profile-sidebar__bar-track" aria-hidden="true">
											<span className="profile-sidebar__bar-fill" style={{ width: `${widthPercent}%` }} />
										</div>
									</div>
								)
							})}
						</div>
					)}
				</section>
			)}

			{isDoctor && (
				<section className="profile-sidebar__stats" aria-label="Информация о приемах">
					<h2 className="profile-sidebar__stats-title">Приемы за месяц</h2>
					<p className="profile-sidebar__stats-subtitle">{monthlyLabel}</p>

					<div className="profile-sidebar__row">
						<div className="profile-sidebar__label">Проведено приемов</div>
						<div className="profile-sidebar__value">{doctorMonthlyAppointmentsCount}</div>
					</div>
				</section>
			)}
		</div>
	)
}

export default ProfileSidebar

