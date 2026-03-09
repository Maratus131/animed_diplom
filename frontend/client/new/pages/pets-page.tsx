const pets = [
	{ name: 'Barsik', type: 'Cat', age: '4 years', lastVisit: 'February 12, 2026' },
	{ name: 'Laima', type: 'Dog', age: '2 years', lastVisit: 'March 3, 2026' },
]

function PetsPageMock() {
	return (
		<section className="mock-page" id="pets" aria-labelledby="pets-title">
			<div className="mock-page__head">
				<p className="mock-page__kicker">02</p>
				<h2 className="mock-page__title" id="pets-title">
					Pet cards and visit history
				</h2>
			</div>

			<div className="split-grid split-grid--wide">
				<article className="panel">
					<h3 className="panel__title">User profile</h3>
					<div className="profile-box">
						<div>
							<p className="profile-box__name">Anna Smirnova</p>
							<p className="profile-box__meta">2 pets • 8 clinic visits</p>
						</div>
						<button type="button" className="btn btn--primary">Add pet</button>
					</div>

					<ul className="pet-list" role="list">
						{pets.map((pet) => (
							<li className="pet-card" key={pet.name}>
								<div className="pet-card__avatar" aria-hidden="true">{pet.name[0]}</div>
								<div>
									<h4>{pet.name}</h4>
									<p>{pet.type} • {pet.age}</p>
									<p>Last visit: {pet.lastVisit}</p>
								</div>
							</li>
						))}
					</ul>
				</article>

				<article className="panel panel--soft">
					<h3 className="panel__title">Visit timeline</h3>
					<ul className="timeline" role="list">
						<li>
							<p className="timeline__date">March 3, 2026</p>
							<p>Therapist checkup, ultrasound was scheduled.</p>
						</li>
						<li>
							<p className="timeline__date">January 18, 2026</p>
							<p>Vaccination and preventive follow-up.</p>
						</li>
						<li>
							<p className="timeline__date">December 12, 2025</p>
							<p>Online consultation through AI bot.</p>
						</li>
					</ul>
				</article>
			</div>
		</section>
	)
}

export { PetsPageMock }
