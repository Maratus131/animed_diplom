import { Navigate } from 'react-router-dom'
import AdminShell from '../../components/admin-panel/admin-shell/admin-shell'
import ServicesOverview from '../../components/admin-panel/services-overview/services-overview'
import LoadingSpinner from '../../components/loading-spinner/loading-spinner'
import { AppRoute } from '../../const'
import { useAppSelector } from '../../hooks'
import { getUserData } from '../../store/selectors'
import { isAdminUser } from '../../utils/routing'
import '../admin-page/admin-page.css'

function AdminServicesPage() {
	const user = useAppSelector(getUserData)

	if (!user) {
		return <LoadingSpinner />
	}

	if (!isAdminUser(user)) {
		return <Navigate to={AppRoute.Profile} />
	}

	return (
		<AdminShell
			title="Услуги"
			subtitle="Отдельный маршрут под управление услугами. Страница уже отделена от врачей, клиентов и приемов."
		>
			<ServicesOverview />
		</AdminShell>
	)
}

export default AdminServicesPage
