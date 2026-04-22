import { Navigate } from 'react-router-dom'
import { AppRoute } from '../../const'
import { useAppSelector } from '../../hooks'
import { getUserData } from '../../store/selectors'
import { getAuthorizedHomeRoute, isAdminUser } from '../../utils/routing'

function AdminPage() {
	const user = useAppSelector(getUserData)

	if (!isAdminUser(user)) {
		return <Navigate to={getAuthorizedHomeRoute(user)} replace />
	}

	return <Navigate to={AppRoute.AdminAppointments} replace />
}

export default AdminPage
