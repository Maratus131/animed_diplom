export type AdminAppointmentStatusStatsDto = {
	status: string
	count: number
}

export type AdminDoctorAttendanceStatsDto = {
	doctor_id: string
	doctor_name: string
	completed_appointments: number
}

export type AdminDashboardStatsDto = {
	total_clients: number
	total_pets: number
	total_doctors: number
	total_services: number
	total_appointments: number
	scheduled_appointments: number
	completed_appointments: number
	cancelled_appointments: number
	appointments_this_month: number
	completed_this_month: number
	cancelled_this_month: number
	status_breakdown: AdminAppointmentStatusStatsDto[]
	top_doctors: AdminDoctorAttendanceStatsDto[]
}
