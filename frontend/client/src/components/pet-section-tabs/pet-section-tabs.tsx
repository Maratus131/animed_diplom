import './pet-section-tabs.css'

type PetSectionTabsProps = {
	mode: 'diary' | 'medical'
	onModeChange: (mode: 'diary' | 'medical') => void
}

function PetSectionTabs({ mode, onModeChange }: PetSectionTabsProps) {
	return (
		<div className="pet-section-tabs" role="tablist" aria-label="Переключение между дневником и медицинской картой">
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
				onClick={() => onModeChange('medical')}
				className={mode === 'medical' ? 'pet-section-tabs__tab is-active' : 'pet-section-tabs__tab'}
				type="button"
				aria-current={mode === 'medical' ? 'true' : undefined}
			>
				Медкарта
			</button>
		</div>
	)
}

export { PetSectionTabs }

