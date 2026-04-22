export type DoctorScheduleDto = {
    id: string;
    doctorId: string;
    dayOfWeek: string;
    startTime: string;
    endTime: string;
    breakStartTime: string | null;
    breakEndTime: string | null;
    slotDurationMinutes: number;
    active: boolean;
}

export type DoctorScheduleFormData = {
    dayOfWeek: string;
    startTime: string;
    endTime: string;
    breakStartTime: string | null;
    breakEndTime: string | null;
    slotDurationMinutes: number;
    active: boolean;
}

export type DoctorScheduleOverrideDto = {
    id: string;
    doctorId: string;
    date: string;
    active: boolean;
    startTime: string | null;
    endTime: string | null;
    breakStartTime: string | null;
    breakEndTime: string | null;
    slotDurationMinutes: number | null;
}

export type DoctorScheduleOverrideFormData = {
    date: string;
    active: boolean;
    startTime: string | null;
    endTime: string | null;
    breakStartTime: string | null;
    breakEndTime: string | null;
    slotDurationMinutes: number | null;
}

export type PublishDoctorSlotsPayload = {
    dateFrom: string;
    dateTo: string;
}
