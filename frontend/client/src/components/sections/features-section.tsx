import "./features-section.css"


const features = [
	{
		id: 1,
		title: 'Онлайн-запись 24/7',
		description: 'Записывайтесь к ветеринару в любое время',
		iconSrc: '/img/feat1.png',
	},
	{
		id: 2,
		title: 'Чат-бот',
		description: 'Опишите симптомы и бот порекомендует специалиста',
		iconSrc: '/img/feat2.png',
	},
	{
		id: 3,
		title: 'Профили ваших питомцев',
		description: 'Храните данные о питомцах и посещениях в одном месте',
		iconSrc: '/img/feat3.png',
	},
	{
		id: 4,
		title: 'История визитов к ветеринару',
		description: 'Просмотр подробностей  и рекомендаций от врача',
		iconSrc: '/img/feat4.png',
	},
	{
		id: 5,
		title: 'Статистика посещений ',
		description: 'Просматривайте статистику по питомцу прямо в профиле',
		iconSrc: '/img/feat5.png',
	},
	{
		id: 6,
		title: 'Вопрос ветеринару',
		description: 'Спросите совета ветеринара по уходу, питанию и лечению',
		iconSrc: '/img/feat6.png',
	},
]

function FeaturesSection() {
	return (
		<section className="features" aria-labelledby="features-title">
			<h2 className="features__title" id="features-title">
				Наши возможности
			</h2>

			<ul className="features__grid" role="list">
				{features.map((feature) => (
					<li key={feature.id} className="features__item">
						<img src={feature.iconSrc} alt="" aria-hidden="true" className="features__icon" />
						<div>
							<h3 className="features__item-title">{feature.title}</h3>
							<p className="features__item-description">{feature.description}</p>
						</div>
					</li>
				))}
			</ul>
		</section>
	)
}

export default FeaturesSection

