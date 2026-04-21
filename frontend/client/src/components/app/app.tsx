import type { JSX } from 'react'
import MainPage from '../../pages/main-page/main-page'
import { BrowserRouter, Route, Routes } from 'react-router-dom'
import { LoginPage } from '../../pages/login-page/login-page'
import { RegisterPage } from '../../pages/register-page/register-page'
import { AppRoute, AuthorizationStatus } from '../../const'
import { PrivateRoute } from '../private-route/private-route'
import { useAppSelector } from '../../hooks'
import ProfilePage from '../../pages/profile-page/profile-page'
import LoadingSpinner from '../loading-spinner/loading-spinner'
import PetsPage from '../../pages/pets-page/pets-page'

function App(): JSX.Element {
	const authorizationStatus = useAppSelector((state) => state.authorizationStatus);

	if (authorizationStatus === AuthorizationStatus.Unknown) {
		return <LoadingSpinner />
	}


	return (
		<BrowserRouter>
			<Routes>
				<Route path={AppRoute.Main} element={<MainPage />} />
				<Route path={AppRoute.Login} element={<LoginPage />} />
				<Route path={AppRoute.Register} element={<RegisterPage />} />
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
			</Routes>
		</BrowserRouter>
	)
}

export default App
