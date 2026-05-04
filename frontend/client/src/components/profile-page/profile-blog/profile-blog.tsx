import './profile-blog.css'

function ProfileBlog() {
	return (
		<section
			className="profile-blog profile-page__anchor-section"
			id="blog"
			aria-label="Блог"
		>
			<h2 className="profile-blog__title">Блог</h2>
			<div className="profile-blog__content">
				<p className="profile-blog__text">
					Этот блок уже выделен под профиль врача с блогом. Сюда можно без изменения
					навигации добавить статьи, заметки и рекомендации для клиентов.
				</p>
			</div>
		</section>
	)
}

export default ProfileBlog

