function BotPageMock() {
	return (
		<section className="mock-page" id="bot" aria-labelledby="bot-title">
			<div className="mock-page__head">
				<p className="mock-page__kicker">04</p>
				<h2 className="mock-page__title" id="bot-title">
					AI bot with specialist recommendation
				</h2>
			</div>

			<div className="split-grid split-grid--wide">
				<article className="panel chat-panel">
					<h3 className="panel__title">Chat with bot</h3>
					<div className="chat-feed">
						<p className="chat chat--user">My pet has been coughing and looks weak for two days.</p>
						<p className="chat chat--bot">Got it. Does your pet have fever and reduced appetite?</p>
						<p className="chat chat--user">Yes, appetite is low and temperature is 39.4.</p>
						<p className="chat chat--bot">I recommend booking a therapist today. If symptoms worsen, go to emergency care.</p>
					</div>
					<div className="chat-input">
						<input type="text" placeholder="Describe symptoms" />
						<button type="button" className="btn btn--secondary">Send</button>
					</div>
				</article>

				<article className="panel panel--soft">
					<h3 className="panel__title">Bot recommendation</h3>
					<p className="recommendation__badge">Therapist</p>
					<p className="recommendation__text">
						Preliminary output: signs of inflammatory process, in-person examination is required.
					</p>
					<ul className="check-list" role="list">
						<li>Nearest slot: today at 18:30</li>
						<li>Prepare a list of current medications</li>
						<li>Bring previous visit records</li>
					</ul>
					<button type="button" className="btn btn--primary">Proceed to booking</button>
				</article>
			</div>
		</section>
	)
}

export { BotPageMock }
