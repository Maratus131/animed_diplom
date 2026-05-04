import { Navigate } from 'react-router-dom'
import AdminShell from '../../components/admin-panel/admin-shell/admin-shell'
import AdminAppointmentBooking from '../../components/admin-panel/admin-appointment-booking/admin-appointment-booking'
import LoadingSpinner from '../../components/loading-spinner/loading-spinner'
import { AppRoute } from '../../const'
import { useAppSelector } from '../../hooks'
import { getUserData } from '../../store/selectors'
import { isAdminUser } from '../../utils/routing'
import '../admin-page/admin-page.css'
import './admin-booking-page.css'

function AdminBookingPage() {
	const user = useAppSelector(getUserData)

	if (!user) {
		return <LoadingSpinner />
	}

	if (!isAdminUser(user)) {
		return <Navigate to={AppRoute.Profile} />
	}

	return (
		<div className="admin-booking-page">
			<AdminShell
				title="Запись клиента"
				subtitle="Плановая запись через слоты или экстренный визит без записи (с ручным указанием даты и времени)."
			>
				<AdminAppointmentBooking />
			</AdminShell>
		</div>
	)
}

export default AdminBookingPage

