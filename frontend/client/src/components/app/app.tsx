import type { JSX } from 'react'
import NewApp from '../../../new/new-app'
import MainPage from '../../pages/main-page/main-page'

function App(): JSX.Element {
	const isNewPagesRoute = window.location.pathname.startsWith('/new') || window.location.hash === '#new'

	return isNewPagesRoute ? <NewApp /> : <MainPage />
}

export default App
