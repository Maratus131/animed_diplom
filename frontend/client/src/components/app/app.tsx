import type { JSX } from 'react'
import MainPage from '../../pages/main-page/main-page'
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom'
import { LoginPage } from '../../pages/login-page/login-page'
import { RegisterPage } from '../../pages/register-page/register-page'
import { AppRoute, AuthorizationStatus } from '../../const'
import { PrivateRoute } from '../private-route/private-route'
import { useAppSelector } from '../../hooks'
import ProfilePage from '../../pages/profile-page/profile-page'
import LoadingSpinner from '../loading-spinner/loading-spinner'
import PetsPage from '../../pages/pets-page/pets-page'
import AppointmentsPage from '../../pages/appointments-page/appointments-page'
import DoctorAppointmentsPage from '../../pages/doctor-appointments-page/doctor-appointments-page'
import AdminPage from '../../pages/admin-page/admin-page'
import AdminServicesPage from '../../pages/admin-services-page/admin-services-page'
import AdminDoctorsPage from '../../pages/admin-doctors-page/admin-doctors-page'
import AdminClientsPage from '../../pages/admin-clients-page/admin-clients-page'
import AdminAppointmentsPage from '../../pages/admin-appointments-page/admin-appointments-page'
import AdminBookingPage from '../../pages/admin-booking-page/admin-booking-page'
import AdminGuestRequestsPage from '../../pages/admin-guest-requests-page/admin-guest-requests-page'
import AdminBotPage from '../../pages/admin-bot-page/admin-bot-page'
import AdminPromptsPage from '../../pages/admin-prompts-page/admin-prompts-page'
import { getAuthorizedHomeRoute } from '../../utils/routing'
import ServicesPage from '../../pages/services-page/services-page'
import ForgotPasswordPage from '../../pages/forgot-password-page/forgot-password-page'
import ResetPasswordPage from '../../pages/reset-password-page/reset-password-page'

function App(): JSX.Element {
	const authorizationStatus = useAppSelector((state) => state.authorizationStatus);
	const user = useAppSelector((state) => state.userData);

	if (authorizationStatus === AuthorizationStatus.Unknown) {
		return <LoadingSpinner />
	}


	return (
		<BrowserRouter>
			<Routes>
				<Route
					path={AppRoute.Main}
					element={
						authorizationStatus === AuthorizationStatus.Auth
							? <Navigate to={getAuthorizedHomeRoute(user)} replace />
							: <MainPage />
					}
				/>
				<Route path={AppRoute.Login} element={<LoginPage />} />
				<Route path={AppRoute.Register} element={<RegisterPage />} />
				<Route path={AppRoute.ForgotPassword} element={<ForgotPasswordPage />} />
				<Route path={AppRoute.ResetPassword} element={<ResetPasswordPage />} />
				<Route path={AppRoute.Services} element={<ServicesPage />} />
				<Route
					path={AppRoute.Profile}
					element={
						<PrivateRoute
							authorizationStatus={authorizationStatus}
						>
							<ProfilePage />
						</PrivateRoute>
					}
				/>
				<Route
					path={AppRoute.Pets}
					element={
						<PrivateRoute
							authorizationStatus={authorizationStatus}
						>
							<PetsPage />
						</PrivateRoute>
					}
				/>
				<Route
					path={AppRoute.Appointments}
					element={
						<PrivateRoute
							authorizationStatus={authorizationStatus}
						>
							<AppointmentsPage />
						</PrivateRoute>
					}
				/>
				<Route
					path={AppRoute.DoctorAppointments}
					element={
						<PrivateRoute
							authorizationStatus={authorizationStatus}
						>
							<DoctorAppointmentsPage />
						</PrivateRoute>
					}
				/>
				<Route
					path={AppRoute.Admin}
					element={
						<PrivateRoute
							authorizationStatus={authorizationStatus}
						>
							<AdminPage />
						</PrivateRoute>
					}
				/>
				<Route
					path={AppRoute.AdminServices}
					element={
						<PrivateRoute authorizationStatus={authorizationStatus}>
							<AdminServicesPage />
						</PrivateRoute>
					}
				/>
				<Route
					path={AppRoute.AdminDoctors}
					element={
						<PrivateRoute authorizationStatus={authorizationStatus}>
							<AdminDoctorsPage />
						</PrivateRoute>
					}
				/>
				<Route
					path={AppRoute.AdminClients}
					element={
						<PrivateRoute authorizationStatus={authorizationStatus}>
							<AdminClientsPage />
						</PrivateRoute>
					}
				/>
				<Route
					path={AppRoute.AdminAppointments}
					element={
						<PrivateRoute authorizationStatus={authorizationStatus}>
							<AdminAppointmentsPage />
						</PrivateRoute>
					}
				/>
				<Route
					path={AppRoute.AdminBooking}
					element={
						<PrivateRoute authorizationStatus={authorizationStatus}>
							<AdminBookingPage />
						</PrivateRoute>
					}
				/>
				<Route
					path={AppRoute.AdminGuestRequests}
					element={
						<PrivateRoute authorizationStatus={authorizationStatus}>
							<AdminGuestRequestsPage />
						</PrivateRoute>
					}
				/>
				<Route
					path={AppRoute.AdminBot}
					element={
						<PrivateRoute authorizationStatus={authorizationStatus}>
							<AdminBotPage />
						</PrivateRoute>
					}
				/>
				<Route
					path={AppRoute.AdminPrompts}
					element={
						<PrivateRoute authorizationStatus={authorizationStatus}>
							<AdminPromptsPage />
						</PrivateRoute>
					}
				/>
			</Routes>
		</BrowserRouter>
	)
}

export default App
