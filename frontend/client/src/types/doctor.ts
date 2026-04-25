export type DoctorDto = {
    doctor_id: string;
    first_name: string;
    last_name: string;
    user_id?: string | null;
    specialization_id: number;
    specialization_name: string;
    avatar?: string | null;
}

export type DoctorFormData = {
    first_name: string;
    last_name: string;
    specialization_id: number;
    user_id?: string | null;
    avatar?: File | null;
    login?: string;
    password?: string;
}

export type AdminUserOption = {
    id: string;
    login: string;
    roles: string[];
}

export type SpecializationOption = {
    id: number;
    name: string;
}
