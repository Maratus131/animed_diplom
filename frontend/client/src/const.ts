const AuthorizationStatus = {
    Auth: 'AUTH',
    NoAuth: 'NO_AUTH',
    Unknown: 'UNKNOWN',
}

const APIRoute = {
    Login: '/login',
    Logout: '/logout',
    Clients: '/clients',
    Auth: '/auth',
    Pets: '/pets',
    Species: '/species',
    Breeds: '/breeds',
    Diary: '/diary',
    Doctors: '/doctors',
    Slots: '/slots',
    Services: '/services',
    Appointments: '/appointments',
    GuestAppointmentRequests: '/guest-appointment-requests',
    Users: '/users',
    Specializations: '/specializations',
    Admin: '/admin',
    AdminBot: '/admin/bot',
    AdminPrompts: '/admin/prompts',
    Chat: '/chat',
    PasswordResetRequest: '/auth/password-reset/request',
    PasswordResetConfirm: '/auth/password-reset/confirm',
}

const AppRoute = {
    Main: '/',
    Services: '/services',
    Login: '/login',
    Profile: '/profile',
    Register: '/register',
    Pets: '/pets',
    Appointments: '/appointments',
    DoctorAppointments: '/doctors/appointments',
    Admin: '/admin',
    AdminServices: '/admin/services',
    AdminDoctors: '/admin/doctors',
    AdminClients: '/admin/clients',
    AdminAppointments: '/admin/appointments',
    AdminBooking: '/admin/booking',
    AdminGuestRequests: '/admin/requests',
    AdminBot: '/admin/bot',
    AdminPrompts: '/admin/prompts',
    ResetPassword: '/reset-password',
    ForgotPassword: '/forgot-password',
}

const TIMEOUT_SHOW_ERROR = 2000;

export { AuthorizationStatus, APIRoute, TIMEOUT_SHOW_ERROR, AppRoute };
