const serviceCards = [
	{
		title: 'Initial exam and diagnostics',
		price: '2,500 RUB',
		description: 'Examination, first consultation, and referral to tests.',
	},
	{
		title: 'Vaccination',
		price: '1,800 RUB',
		description: 'Routine vaccination with entry into pet medical record.',
	},
	{
		title: 'Inpatient monitoring',
		price: '4,200 RUB',
		description: '24-hour condition monitoring for your pet.',
	},
]

function ServicesPageMock() {
	return (
		<section className="mock-page" id="services" aria-labelledby="services-title-new">
			<div className="mock-page__head">
				<p className="mock-page__kicker">07</p>
				<h2 className="mock-page__title" id="services-title-new">
					Service cards with editable pricing and description
				</h2>
			</div>

			<div className="cards-grid">
				{serviceCards.map((service) => (
					<article className="service-card" key={service.title}>
						<h3>{service.title}</h3>
						<p className="service-card__price">{service.price}</p>
						<p className="service-card__desc">{service.description}</p>
						<div className="service-card__actions">
							<button type="button" className="btn btn--secondary">Edit description</button>
							<button type="button" className="btn btn--primary">Update price</button>
						</div>
					</article>
				))}
			</div>
		</section>
	)
}

export { ServicesPageMock }
