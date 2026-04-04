import type { JSX } from 'react'
import MainPage from '../../pages/main-page/main-page'
import { BrowserRouter, Route, Routes } from 'react-router-dom'
import { LoginPage } from '../../pages/login-page/login-page'
import { RegisterPage } from '../../pages/register-page/register-page'

function App(): JSX.Element {
	return (
		<BrowserRouter>
			<Routes>
				<Route path="/" element={<MainPage/>}/>
				<Route path="/login" element={<LoginPage/>}/>
				<Route path="/register" element={<RegisterPage/>}/>
			</Routes>
		</BrowserRouter>
	)
}

export default App
