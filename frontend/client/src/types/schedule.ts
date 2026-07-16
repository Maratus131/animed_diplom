export type DoctorScheduleDto = {
    id: string;
    doctor_id: string;
    day_of_week: string;
    start_time: string;
    end_time: string;
    break_start_time: string | null;
    break_end_time: string | null;
    slot_duration_minutes: number;
    active: boolean;
}

export type DoctorScheduleFormData = {
    day_of_week: string;
    start_time: string;
    end_time: string;
    break_start_time: string | null;
    break_end_time: string | null;
    slot_duration_minutes: number;
    active: boolean;
}

export type DoctorScheduleOverrideDto = {
    id: string;
    doctor_id: string;
    date: string;
    active: boolean;
    start_time: string | null;
    end_time: string | null;
    break_start_time: string | null;
    break_end_time: string | null;
    slot_duration_minutes: number | null;
}

export type DoctorScheduleOverrideFormData = {
    date: string;
    active: boolean;
    start_time: string | null;
    end_time: string | null;
    break_start_time: string | null;
    break_end_time: string | null;
    slot_duration_minutes: number | null;
}

export type PublishDoctorSlotsPayload = {
    dateFrom: string;
    dateTo: string;
}
