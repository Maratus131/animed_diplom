import './pet-section-tabs.css'

type PetSectionTabsProps = {
	mode: 'diary' | 'history'
	onModeChange: (mode: 'diary' | 'history') => void
}

function PetSectionTabs({ mode, onModeChange }: PetSectionTabsProps) {
	return (
		<div className="pet-section-tabs" role="tablist" aria-label="Переключение между дневником и историей врачей">
			<span
				className={`pet-section-tabs__indicator pet-section-tabs__indicator--${mode}`}
				aria-hidden="true"
			/>
			<button
				onClick={() => onModeChange('diary')}
				className={mode === 'diary' ? 'pet-section-tabs__tab is-active' : 'pet-section-tabs__tab'}
				type="button"
				aria-current={mode === 'diary' ? 'true' : undefined}
			>
				Личный дневник
			</button>
			<button
				onClick={() => onModeChange('history')}
				className={mode === 'history' ? 'pet-section-tabs__tab is-active' : 'pet-section-tabs__tab'}
				type="button"
				aria-current={mode === 'history' ? 'true' : undefined}
			>
				Приемы
			</button>
		</div>
	)
}

export { PetSectionTabs }

