import './profile-base-info.css'

type ProfileBaseInfoProps = {
	isDoctor: boolean
	specialization?: string
	firstName: string
	lastName: string
	email: string
	phone: string
}

function ProfileBaseInfo({
	isDoctor,
	specialization,
	firstName,
	lastName,
	email,
	phone,
}: ProfileBaseInfoProps) {
	return (
		<section className="profile-base-info" aria-label="Базовая информация">
			<h2 className="profile-base-info__title">
				{isDoctor ? 'Профессиональный профиль' : 'Базовая информация'}
			</h2>

			<div className="profile-base-info__fields">
				<div className="profile-base-info__field">
					<div className="profile-base-info__icon" aria-hidden="true">
						<svg viewBox="0 0 24 24" fill="none">
							<path d="M12 10a4 4 0 1 0 0-8 4 4 0 0 0 0 8Z" />
							<path d="M5 19a7 7 0 0 1 14 0" />
						</svg>
					</div>
					<div className="profile-base-info__meta">
						<div className="profile-base-info__label">Имя</div>
						<div className="profile-base-info__value">{firstName}</div>
					</div>
				</div>

				<div className="profile-base-info__field">
					<div className="profile-base-info__icon" aria-hidden="true">
						<svg viewBox="0 0 24 24" fill="none">
							<path d="M12 10a4 4 0 1 0 0-8 4 4 0 0 0 0 8Z" />
							<path d="M5 19a7 7 0 0 1 14 0" />
						</svg>
					</div>
					<div className="profile-base-info__meta">
						<div className="profile-base-info__label">Фамилия</div>
						<div className="profile-base-info__value">{lastName}</div>
					</div>
				</div>

				{isDoctor ? (
					<div className="profile-base-info__field profile-base-info__field--full">
					<div className="profile-base-info__icon" aria-hidden="true">
						<svg viewBox="0 0 24 24" fill="none">
							<path d="M7 20h10" />
							<path d="M8 20v-6a4 4 0 0 1 8 0v6" />
							<path d="M9 5a3 3 0 0 1 6 0v3H9V5Z" />
							<path d="M12 11v5" />
							<path d="M9.5 13.5h5" />
						</svg>
					</div>
						<div className="profile-base-info__meta">
							<div className="profile-base-info__label">Специализация</div>
							<div className="profile-base-info__value">{specialization ?? '—'}</div>
						</div>
					</div>
				) : (
					<>
						<div className="profile-base-info__field">
							<div className="profile-base-info__icon" aria-hidden="true">
								<svg viewBox="0 0 24 24" fill="none">
									<rect x="3" y="5" width="18" height="14" rx="3" />
									<path d="M4.5 7.5L12 13l7.5-5.5" />
								</svg>
							</div>
							<div className="profile-base-info__meta">
								<div className="profile-base-info__label">Email</div>
								<div className="profile-base-info__value">{email}</div>
							</div>
						</div>

						<div className="profile-base-info__field">
							<div className="profile-base-info__icon" aria-hidden="true">
								<svg viewBox="0 0 24 24" fill="none" aria-hidden="true">
									<path
										d="M22 16.92v3a2 2 0 0 1-2.18 2A19.86 19.86 0 0 1 3 5.18 2 2 0 0 1 5.11 3h3a2 2 0 0 1 2 1.72c.12.86.31 1.7.57 2.5a2 2 0 0 1-.45 2.11L9.09 10.91a16 16 0 0 0 4 4l1.58-1.14a2 2 0 0 1 2.11-.45c.8.26 1.64.45 2.5.57A2 2 0 0 1 22 16.92Z"
										stroke="currentColor"
										strokeWidth="2"
										strokeLinecap="round"
										strokeLinejoin="round"
									/>
								</svg>
							</div>
							<div className="profile-base-info__meta">
								<div className="profile-base-info__label">Номер телефона</div>
								<div className="profile-base-info__value">{phone}</div>
							</div>
						</div>
					</>
				)}
			</div>
		</section>
	)
}

export default ProfileBaseInfo

