function AdminPageMock() {
	return (
		<section className="mock-page" id="admin" aria-labelledby="admin-title">
			<div className="mock-page__head">
				<p className="mock-page__kicker">06</p>
				<h2 className="mock-page__title" id="admin-title">
					User, schedule, and analytics management
				</h2>
			</div>

			<div className="split-grid split-grid--wide">
				<article className="panel">
					<h3 className="panel__title">Users</h3>
					<table className="table">
						<thead>
							<tr>
								<th>Name</th>
								<th>Role</th>
								<th>Status</th>
							</tr>
						</thead>
						<tbody>
							<tr>
								<td>Anna Smirnova</td>
								<td>Client</td>
								<td><span className="chip">Active</span></td>
							</tr>
							<tr>
								<td>Maria Ivanova</td>
								<td>Doctor</td>
								<td><span className="chip">Active</span></td>
							</tr>
							<tr>
								<td>Pavel Romanov</td>
								<td>Administrator</td>
								<td><span className="chip">Online</span></td>
							</tr>
						</tbody>
					</table>
				</article>

				<article className="panel panel--soft">
					<h3 className="panel__title">Doctor schedule</h3>
					<ul className="schedule" role="list">
						<li><strong>Therapist</strong> • 10:00 - 19:00</li>
						<li><strong>Surgeon</strong> • 12:00 - 20:00</li>
						<li><strong>Cardiologist</strong> • 09:00 - 16:00</li>
					</ul>
					<h3 className="panel__title panel__title--mt">Attendance stats</h3>
					<div className="stats">
						<div>
							<p>Today</p>
							<strong>24 visits</strong>
						</div>
						<div>
							<p>This week</p>
							<strong>139 visits</strong>
						</div>
						<div>
							<p>Cancellations</p>
							<strong>6%</strong>
						</div>
					</div>
				</article>
			</div>
		</section>
	)
}

export { AdminPageMock }
