export type AppointmentCardDto = {
	card_id: string
	appointment_id: string
	created_at: string
	updated_at: string

	doctor_id: string
	doctor_first_name: string
	doctor_last_name: string
	specialization: string

	client_id: string
	client_first_name: string
	client_last_name: string
	client_phone_number: string

	pet_id: string
	pet_name: string
	pet_gender: string
	pet_weight: number | null
	sterilized: boolean | null
	breed_id: number | null
	breed_name: string | null
	species_id: number | null

	appointment_datetime: string
	appointment_status: string
	appointment_visit_reason: string
	service_name: string | null

	bot_summary: string | null
	complaints: string | null
	inspection_result: string | null
	diagnosis: string | null
	recommendations: string | null
	treatment: string | null
	doctor_notes: string | null
	vaccine_name: string | null
}

export type UpdateAppointmentCardPayload = {
	complaints?: string | null
	inspection_result?: string | null
	diagnosis?: string | null
	recommendations?: string | null
	treatment?: string | null
	doctor_notes?: string | null
	vaccine_name?: string | null
}
