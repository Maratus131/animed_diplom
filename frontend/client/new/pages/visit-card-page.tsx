function VisitCardPageMock() {
	return (
		<section className="mock-page" id="visit" aria-labelledby="visit-title">
			<div className="mock-page__head">
				<p className="mock-page__kicker">05</p>
				<h2 className="mock-page__title" id="visit-title">
					Doctor visit card
				</h2>
			</div>

			<article className="panel visit-layout">
				<section>
					<h3 className="panel__title">Client and pet</h3>
					<ul className="details" role="list">
						<li><span>Client:</span> Anna Smirnova</li>
						<li><span>Pet:</span> Laima, dog, 2 years</li>
						<li><span>Visit time:</span> March 9, 2026, 18:30</li>
						<li><span>Doctor:</span> Maria Ivanova, therapist</li>
					</ul>
				</section>

				<section>
					<h3 className="panel__title">Bot summary</h3>
					<p className="summary">
						Complaints: coughing, weakness, appetite loss, temperature 39.4. The bot recommended urgent in-person checkup with therapist.
					</p>
				</section>

				<section>
					<h3 className="panel__title">Examination result</h3>
					<div className="result-box">
						<p>Diagnosis:</p>
						<p>Treatment plan:</p>
						<p>Follow-up visit:</p>
					</div>
					<button type="button" className="btn btn--primary">Save visit card</button>
				</section>
			</article>
		</section>
	)
}

export { VisitCardPageMock }
