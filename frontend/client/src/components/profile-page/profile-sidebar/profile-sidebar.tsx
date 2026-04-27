import './profile-sidebar.css'

type ProfileSidebarProps = {
	fullName: string
	login: string
	rolesText: string
	isDoctor: boolean
	petsCount: string
	doctorPetsCount: number
	doctorAppointmentsCount: string
	clientAppointmentsCount: string
}

function ProfileSidebar({
	fullName,
	login,
	rolesText,
	isDoctor,
	petsCount,
	doctorPetsCount,
	doctorAppointmentsCount,
	clientAppointmentsCount,
}: ProfileSidebarProps) {
	return (
		<div className="profile-sidebar">
			<section className="profile-sidebar__card" aria-label="Карточка профиля">
				<div className="profile-sidebar__avatar" aria-hidden="true">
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
				</div>

				<div className="profile-sidebar__name">{fullName}</div>
				<div className="profile-sidebar__login">{login}</div>

				<div className="profile-sidebar__status">
					<span className="profile-sidebar__status-dot" aria-hidden="true" />
					<span className="profile-sidebar__status-text">{rolesText}</span>
				</div>
			</section>

			<section className="profile-sidebar__stats" aria-label="Информация об аккаунте">
				<h2 className="profile-sidebar__stats-title">Информация об аккаунте</h2>

				<div className="profile-sidebar__row">
					<div className="profile-sidebar__label">
						{isDoctor ? 'Количество питомцев клиентов' : 'Количество питомцев'}
					</div>
					<div className="profile-sidebar__value">{isDoctor ? String(doctorPetsCount) : petsCount}</div>
				</div>

				<div className="profile-sidebar__row">
					<div className="profile-sidebar__label">
						{isDoctor ? 'Количество приемов врача' : 'Количество приемов'}
					</div>
					<div className="profile-sidebar__value">{isDoctor ? doctorAppointmentsCount : clientAppointmentsCount}</div>
				</div>
			</section>
		</div>
	)
}

export default ProfileSidebar
