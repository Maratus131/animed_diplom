import { Alert } from 'antd'
import './appointments-hero.css'

type AppointmentsHeroProps = {
	successMessage: string | null
	onCloseMessage: () => void
}

function AppointmentsHero({ successMessage, onCloseMessage }: AppointmentsHeroProps) {
	return (
		<div className="appointments-hero">
			<h1 className="appointments-hero__title">Запись на прием</h1>

			{successMessage && (
				<Alert
					type="success"
					showIcon
					message={successMessage}
					closable
					onClose={onCloseMessage}
				/>
			)}
		</div>
	)
}

export default AppointmentsHero
