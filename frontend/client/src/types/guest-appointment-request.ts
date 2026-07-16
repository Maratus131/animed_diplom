export type GuestAppointmentRequestStatus = 'NEW' | 'PROCESSED'

export type GuestAppointmentRequestDto = {
	id: string
	full_name: string
	phone_number: string
	chat_summary?: string | null
	admin_comment?: string | null
	status: GuestAppointmentRequestStatus
	created_at: string
}

export type ProcessGuestAppointmentRequestPayload = {
	requestId: string
	adminComment?: string
}
