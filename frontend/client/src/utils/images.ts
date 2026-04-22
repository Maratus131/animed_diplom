import type { SyntheticEvent } from 'react'

export const DEFAULT_PET_IMAGE = '/img/mock_pet.png'
export const DEFAULT_DOCTOR_IMAGE = '/img/logo.svg'

export function applyPetImageFallback(event: SyntheticEvent<HTMLImageElement>) {
	const image = event.currentTarget

	if (image.dataset.fallbackApplied === 'true') {
		return
	}

	image.dataset.fallbackApplied = 'true'
	image.src = DEFAULT_PET_IMAGE
}

export function applyDoctorImageFallback(event: SyntheticEvent<HTMLImageElement>) {
	const image = event.currentTarget

	if (image.dataset.fallbackApplied === 'true') {
		return
	}

	image.dataset.fallbackApplied = 'true'
	image.src = DEFAULT_DOCTOR_IMAGE
}
