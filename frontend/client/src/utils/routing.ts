import { AppRoute } from '../const'
import { UserData } from '../types/user-data'

export function isAdminUser(user: UserData | null | undefined) {
	return Boolean(user?.roles.includes('Admin'))
}

export function isDoctorUser(user: UserData | null | undefined) {
	return Boolean(user?.roles.includes('Doctor'))
}

export function isClientUser(user: UserData | null | undefined) {
	return Boolean(user?.client_id || user?.roles.includes('Client'))
}

export function getAuthorizedHomeRoute(user: UserData | null | undefined) {
	if (isAdminUser(user)) {
		return AppRoute.AdminAppointments
	}

	if (isDoctorUser(user)) {
		return AppRoute.Profile
	}

	return AppRoute.Profile
}
