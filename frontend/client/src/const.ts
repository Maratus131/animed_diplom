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
}

const AppRoute = {
    Main: '/',
    Login: '/login',
    Profile: '/profile',
    Register: '/register',

}

const TIMEOUT_SHOW_ERROR = 2000;

export { AuthorizationStatus, APIRoute, TIMEOUT_SHOW_ERROR, AppRoute };