function BookingPageMock() {
	return (
		<section className="mock-page" id="booking" aria-labelledby="booking-title">
			<div className="mock-page__head">
				<p className="mock-page__kicker">03</p>
				<h2 className="mock-page__title" id="booking-title">
					Doctor appointment booking
				</h2>
			</div>

			<article className="panel">
				<h3 className="panel__title">Booking form</h3>
				<div className="booking-steps" role="list">
					<div className="booking-step" role="listitem">
						<p className="booking-step__num">1</p>
						<p>Select pet</p>
					</div>
					<div className="booking-step" role="listitem">
						<p className="booking-step__num">2</p>
						<p>Select doctor and time</p>
					</div>
					<div className="booking-step" role="listitem">
						<p className="booking-step__num">3</p>
						<p>Confirm visit</p>
					</div>
				</div>

				<form className="form-grid form-grid--triple" action="#" method="post">
					<label className="field">
						<span>Pet</span>
						<select>
							<option>Laima</option>
							<option>Barsik</option>
						</select>
					</label>
					<label className="field">
						<span>Doctor</span>
						<select>
							<option>Therapist</option>
							<option>Surgeon</option>
							<option>Cardiologist</option>
						</select>
					</label>
					<label className="field">
						<span>Date and time</span>
						<input type="datetime-local" />
					</label>
					<button type="button" className="btn btn--primary">Book appointment</button>
				</form>
			</article>
		</section>
	)
}

export { BookingPageMock }
