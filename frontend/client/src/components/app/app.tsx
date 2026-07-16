import { lazy, Suspense, type JSX } from 'react'
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom'
import { AppRoute, AuthorizationStatus } from '../../const'
import { PrivateRoute } from '../private-route/private-route'
import { useAppSelector } from '../../hooks'
import LoadingSpinner from '../loading-spinner/loading-spinner'
import { getAuthorizedHomeRoute } from '../../utils/routing'

const MainPage = lazy(() => import('../../pages/main-page/main-page'))
const LoginPage = lazy(() => import('../../pages/login-page/login-page').then((module) => ({ default: module.LoginPage })))
const RegisterPage = lazy(() => import('../../pages/register-page/register-page').then((module) => ({ default: module.RegisterPage })))
const ProfilePage = lazy(() => import('../../pages/profile-page/profile-page'))
const PetsPage = lazy(() => import('../../pages/pets-page/pets-page'))
const AppointmentsPage = lazy(() => import('../../pages/appointments-page/appointments-page'))
const DoctorAppointmentsPage = lazy(() => import('../../pages/doctor-appointments-page/doctor-appointments-page'))
const AdminPage = lazy(() => import('../../pages/admin-page/admin-page'))
const AdminServicesPage = lazy(() => import('../../pages/admin-services-page/admin-services-page'))
const AdminDoctorsPage = lazy(() => import('../../pages/admin-doctors-page/admin-doctors-page'))
const AdminClientsPage = lazy(() => import('../../pages/admin-clients-page/admin-clients-page'))
const AdminAppointmentsPage = lazy(() => import('../../pages/admin-appointments-page/admin-appointments-page'))
const AdminBookingPage = lazy(() => import('../../pages/admin-booking-page/admin-booking-page'))
const AdminGuestRequestsPage = lazy(() => import('../../pages/admin-guest-requests-page/admin-guest-requests-page'))
const AdminBotPage = lazy(() => import('../../pages/admin-bot-page/admin-bot-page'))
const AdminPromptsPage = lazy(() => import('../../pages/admin-prompts-page/admin-prompts-page'))
const ServicesPage = lazy(() => import('../../pages/services-page/services-page'))
const ForgotPasswordPage = lazy(() => import('../../pages/forgot-password-page/forgot-password-page'))
const ResetPasswordPage = lazy(() => import('../../pages/reset-password-page/reset-password-page'))

function App(): JSX.Element {
	const authorizationStatus = useAppSelector((state) => state.authorizationStatus);
	const user = useAppSelector((state) => state.userData);

	if (authorizationStatus === AuthorizationStatus.Unknown) {
		return <LoadingSpinner />
	}


	return (
		<BrowserRouter>
			<Suspense fallback={<LoadingSpinner />}>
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
			</Suspense>
		</BrowserRouter>
	)
}

export default App
