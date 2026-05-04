import "./services-section.css"

const services = [
	{
		id: 1,
		title: 'Первичный прием и забота',
		description:
			'Комплексный осмотр питомца, консультации ветеринара и профилактические процедуры. Помогаем вовремя выявить проблемы и сохранить здоровье вашего любимца.',
		imageSrc: '/img/serv1.png',
	},
	{
		id: 2,
		title: 'Точная диагностика',
		description:
			'Лабораторные анализы и современные методы исследования для точного определения состояния здоровья и постановки диагноза.',
		imageSrc: '/img/serv2.png',
	},
	{
		id: 3,
		title: 'Лечение и восстановление',
		description:
			'Индивидуальный план лечения, хирургические вмешательства и дальнейшее наблюдение для полного восстановления питомца.',
		imageSrc: '/img/serv3.png',
	},
]

function ServicesSection() {
	return (
		<section className="services" id="services" aria-labelledby="services-title">
			<h2 className="services__title" id="services-title">
				Профессиональная помощь вашим питомцам			</h2>
			<ul className="services__grid" role="list">
				{services.map((service) => (
					<li key={service.id}>
						<article className="services__item">
							<div className="services__image-container">
								<img src={service.imageSrc} alt={service.title} className="services__image" />
							</div>
							<div className="services__body">
								<h3 className="services__item-title">{service.title}</h3>
								<p className="services__item-description">{service.description}</p>
							</div>
						</article>
					</li>
				))}
			</ul>
		</section>
	)
}

export default ServicesSection

