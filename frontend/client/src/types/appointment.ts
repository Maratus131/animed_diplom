export type DoctorSlotDto = {
    id: string;
    doctor_id: string;
    doctor_first_name: string;
    doctor_last_name: string;
    date: string;
    start_time: string;
    end_time: string;
    status: string;
}

export type AppointmentDto = {
    id: string;
    doctor_id: string;
    doctor_first_name: string;
    doctor_last_name: string;
    client_id: string;
    pet_id: string;
    pet_name: string;
    service_id?: number | null;
    service_name?: string | null;
    service_price?: number | null;
    duration_minutes?: number | null;
    datetime: string;
    visit_reason: string;
    status: string;
    createdAt: string;
    walk_in?: boolean;
}

export type CreateAppointmentPayload = {
    client_id: string;
    pet_id: string;
    service_id: number;
    slot_id?: string;
    doctor_id?: string;
    datetime?: string;
    visit_reason: string;
    bot_summary?: string;
}
