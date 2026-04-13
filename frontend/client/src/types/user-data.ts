export type UserData = {
    user_id: string;
    login: string;
    email: string;
    roles: string[];
    client_id?: string;
    clientId?: string;
    doctor_id?: string | null;
    doctorId?: string | null;
    /** если бэкенд отдаёт в /me (snake_case или camelCase) */
    first_name?: string;
    last_name?: string;
    phone_number?: string;
    firstName?: string;
    lastName?: string;
    phoneNumber?: string;
};
