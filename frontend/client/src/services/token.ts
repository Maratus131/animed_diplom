const ACCESS_TOKEN_KEY = 'access_token'
const REFRESH_TOKEN_KEY = 'refresh_token'

export type Token = string

export const getToken = (): Token => {
    const token = localStorage.getItem(ACCESS_TOKEN_KEY)
    return token ?? ''
}

export const getRefreshToken = (): Token => {
    const token = localStorage.getItem(REFRESH_TOKEN_KEY)
    return token ?? ''
}

export const saveToken = (token: Token): void => {
  localStorage.setItem(ACCESS_TOKEN_KEY, token)
}

export const saveRefreshToken = (token: Token): void => {
  localStorage.setItem(REFRESH_TOKEN_KEY, token)
}

export const dropToken = (): void => {
  localStorage.removeItem(ACCESS_TOKEN_KEY)
}

export const dropRefreshToken = (): void => {
  localStorage.removeItem(REFRESH_TOKEN_KEY)
}

export const dropAuthData = (): void => {
  dropToken()
  dropRefreshToken()
}