import './profile-toolbar.css'

type ProfileToolbarProps = {
	title: string
	canEdit: boolean
	onEditClick: () => void
}

function ProfileToolbar({ title, canEdit, onEditClick }: ProfileToolbarProps) {
	return (
		<div className="profile-toolbar">
			<h1 className="profile-toolbar__title">{title}</h1>

			{canEdit && (
				<button
					className="profile-toolbar__edit-button"
					type="button"
					onClick={onEditClick}
				>
					<svg
						className="profile-toolbar__edit-icon"
						xmlns="http://www.w3.org/2000/svg"
						width="24"
						height="24"
						viewBox="0 0 24 24"
						fill="none"
						aria-hidden="true"
					>
						<path
							d="M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4 12.5-12.5Z"
							stroke="currentColor"
							strokeWidth="2"
							strokeLinecap="round"
							strokeLinejoin="round"
						/>
					</svg>
					<span>Редактировать</span>
				</button>
			)}
		</div>
	)
}

export default ProfileToolbar
