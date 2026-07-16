export type PetMedicalCardVisitDto = {
	appointment_id: string
	card_id: string
	datetime: string
	doctor_name: string
	service_name: string | null
	specialization: string | null
	visit_reason: string
	complaints: string | null
	inspection_result: string | null
	diagnosis: string | null
	recommendations: string | null
	treatment: string | null
	doctor_notes: string | null
}

export type PetVaccinationDto = {
	appointment_id: string
	vaccine_name: string
	vaccination_date: string
	valid_until: string
	status: 'ACTIVE' | 'EXPIRING_SOON' | 'EXPIRED'
	doctor_name: string
	comment: string | null
}

export type PetAppointmentHistoryItemDto = {
	appointment_id: string
	datetime: string
	doctor_name: string
	status: string
	service_name: string | null
}

export type PetMedicalCardDto = {
	pet_id: string
	visits: PetMedicalCardVisitDto[]
	vaccinations: PetVaccinationDto[]
	history: PetAppointmentHistoryItemDto[]
}

