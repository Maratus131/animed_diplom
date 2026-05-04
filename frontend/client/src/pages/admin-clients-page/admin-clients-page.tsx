import { Navigate } from 'react-router-dom'
import { useEffect } from 'react'
import AdminShell from '../../components/admin-panel/admin-shell/admin-shell'
import ClientsManagement from '../../components/admin-panel/clients-management/clients-management'
import LoadingSpinner from '../../components/loading-spinner/loading-spinner'
import { AppRoute } from '../../const'
import { useAppDispatch, useAppSelector } from '../../hooks'
import { fetchUsersAction, registerClientAction } from '../../store/api-actions'
import { getAdminUsers, getAdminUsersLoading, getUserData } from '../../store/selectors'
import { RegisterClientRequest } from '../../types/auth'
import { isAdminUser } from '../../utils/routing'
import '../admin-page/admin-page.css'

function AdminClientsPage() {
	const dispatch = useAppDispatch()
	const user = useAppSelector(getUserData)
	const adminUsers = useAppSelector(getAdminUsers)
	const isAdminUsersLoading = useAppSelector(getAdminUsersLoading)

	useEffect(() => {
		if (!isAdminUser(user)) {
			return
		}

		dispatch(fetchUsersAction())
	}, [dispatch, user])

	if (!user || isAdminUsersLoading) {
		return <LoadingSpinner />
	}

	if (!isAdminUser(user)) {
		return <Navigate to={AppRoute.Profile} />
	}

	const handleCreateClient = async (payload: RegisterClientRequest) => {
		const resultAction = await dispatch(registerClientAction(payload))

		if (!registerClientAction.fulfilled.match(resultAction)) {
			return {
				success: false,
				message: resultAction.payload ?? 'Не удалось создать клиента.',
			}
		}

		dispatch(fetchUsersAction())
		return { success: true }
	}

	return (
		<AdminShell
			title="Клиенты"
		>
			<ClientsManagement users={adminUsers} onCreateClient={handleCreateClient} />
		</AdminShell>
	)
}

export default AdminClientsPage
