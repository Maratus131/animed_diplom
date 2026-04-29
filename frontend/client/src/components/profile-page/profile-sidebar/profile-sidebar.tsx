import './profile-sidebar.css'

type ProfileSidebarProps = {
	fullName: string
	login: string
	rolesText: string
	isDoctor: boolean
	avatarUrl?: string | null
	petsCount: string
	doctorAppointmentsCount: string
	clientAppointmentsCount: string
}

function ProfileSidebar({
	fullName,
	login,
	rolesText,
	isDoctor,
	avatarUrl,
	petsCount,
	doctorAppointmentsCount,
	clientAppointmentsCount,
}: ProfileSidebarProps) {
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
								<path d="M12 10a4 4 0 1 0 0-8 4 4 0 0 0 0 8Z" />
								<path d="M5 19a7 7 0 0 1 14 0" />
							</svg>
						</div>
					)}
				</div>

				<div className="profile-sidebar__name">{fullName}</div>
				{!isDoctor && <div className="profile-sidebar__login">{login}</div>}

				<div className="profile-sidebar__status">
					<span className="profile-sidebar__status-dot" aria-hidden="true" />
					<span className="profile-sidebar__status-text">{rolesText}</span>
				</div>
			</section>

			{!isDoctor && (
				<section className="profile-sidebar__stats" aria-label="Информация об аккаунте">
					<h2 className="profile-sidebar__stats-title">Информация об аккаунте</h2>

					<div className="profile-sidebar__row">
						<div className="profile-sidebar__label">Количество питомцев</div>
						<div className="profile-sidebar__value">{petsCount}</div>
					</div>

					<div className="profile-sidebar__row">
						<div className="profile-sidebar__label">Количество приемов</div>
						<div className="profile-sidebar__value">{clientAppointmentsCount}</div>
					</div>
				</section>
			)}

			{isDoctor && (
				<section className="profile-sidebar__stats" aria-label="Информация о врачах">
					<h2 className="profile-sidebar__stats-title">Приемы</h2>

					<div className="profile-sidebar__row">
						<div className="profile-sidebar__label">Предстоящих приемов</div>
						<div className="profile-sidebar__value">{doctorAppointmentsCount}</div>
					</div>
				</section>
			)}
		</div>
	)
}

export default ProfileSidebar
