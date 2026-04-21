export type RegisterClientRequest = {
	login: string
	password: string
	firstName: string
	lastName: string
	phoneNumber: string
	email: string
}

export type RegisterClientResponse = {
	clientId: string
	firstName: string
	lastName: string
	phoneNumber: string
	userId: string
	login: string
	email: string
}

export type LoginRequest = {
	login: string
	password: string
}
