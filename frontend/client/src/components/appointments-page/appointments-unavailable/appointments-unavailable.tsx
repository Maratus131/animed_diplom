import './appointments-unavailable.css'

function AppointmentsUnavailable() {
	return (
		<section className="appointments-unavailable" aria-label="Запись недоступна">
			<h1 className="appointments-unavailable__title">Запись недоступна</h1>
			<p className="appointments-unavailable__subtitle">
				Эта форма предназначена для клиентских профилей. Для управления врачами и слотами используйте админ-панель.
			</p>
		</section>
	)
}

export default AppointmentsUnavailable
