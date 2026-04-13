import { useEffect, useState } from 'react'
import AppFooter from '../../components/app-footer/app-footer'
import AppHeader from '../../components/app-header/app-header'
import LoadingSpinner from '../../components/loading-spinner/loading-spinner'
import { APIRoute } from '../../const'
import { useAppSelector } from '../../hooks'
import { api } from '../../services/api'
import { getUserData } from '../../store/selectors'
import './profile-page.css'

const ROLE_LABELS: Record<string, string> = {
    Client: 'Клиент',
    Doctor: 'Врач',
    Admin: 'Администратор',
}

function formatRoles(roles: string[]): string {
    return roles.map((r) => ROLE_LABELS[r] ?? r).join(', ')
}

type ClientProfileResponse = {
    id?: string
    first_name?: string | null
    last_name?: string | null
    email?: string | null
    login?: string | null
    phone_number?: string | null
    firstName?: string | null
    lastName?: string | null
    phoneNumber?: string | null
}

const DASH = '—'

function valueOrDash(value: string | null | undefined): string {
    if (value === null || value === undefined) {
        return DASH
    }

    const trimmedValue = value.trim()
    return trimmedValue.length > 0 ? trimmedValue : DASH
}

function ProfilePage() {
    const user = useAppSelector(getUserData)
    const [clientProfile, setClientProfile] = useState<ClientProfileResponse | null>(null)
    const [isLoadingProfile, setIsLoadingProfile] = useState(true)

    useEffect(() => {
        if (!user) {
            return
        }

        const userId = user.user_id

        if (!userId) {
            setClientProfile(null)
            setIsLoadingProfile(false)
            return
        }

        let isMounted = true
        setIsLoadingProfile(true)

        api.get<ClientProfileResponse>(`${APIRoute.Clients}/by-user/${userId}`)
            .then(({ data }) => {
                if (isMounted) {
                    setClientProfile(data)
                }
            })
            .catch(() => {
                if (isMounted) {
                    setClientProfile(null)
                }
            })
            .finally(() => {
                if (isMounted) {
                    setIsLoadingProfile(false)
                }
            })

        return () => {
            isMounted = false
        }
    }, [user])

    if (!user || isLoadingProfile) {
        return <LoadingSpinner />
    }

    const firstName = valueOrDash(
        clientProfile?.first_name ??
        clientProfile?.firstName ??
        user.first_name ??
        user.firstName,
    )

    const lastName = valueOrDash(
        clientProfile?.last_name ??
        clientProfile?.lastName ??
        user.last_name ??
        user.lastName,
    )

    const email = valueOrDash(clientProfile?.email ?? user.email)
    const login = valueOrDash(clientProfile?.login ?? user.login)
    const phone = valueOrDash(
        clientProfile?.phone_number ??
        clientProfile?.phoneNumber ??
        user.phone_number ??
        user.phoneNumber,
    )

    const fullNameParts = [lastName, firstName].filter((part) => part !== DASH)
    const fullName = fullNameParts.length > 0 ? fullNameParts.join(' ') : DASH

    const rolesText = formatRoles(user.roles)

    return (
        <div className="page profile-page">
            <div className="page__container profile-page__container">
                <AppHeader />

                <main className="profile-page__main" aria-label="Профиль пользователя">
                    <div className="profile-page__toolbar">
                        <h1 className="profile-page__title">Мой профиль</h1>

                        <button className="profile-page__edit-button" type="button">
                            <svg
                                className="profile-page__edit-icon"
                                xmlns="http://www.w3.org/2000/svg"
                                width="24"
                                height="24"
                                viewBox="0 0 24 24"
                                fill="none"
                                aria-hidden="true"
                            >
                                <path
                                    d="M12 20h9"
                                    stroke="currentColor"
                                    strokeWidth="2"
                                    strokeLinecap="round"
                                    strokeLinejoin="round"
                                />
                                <path
                                    d="M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4 12.5-12.5Z"
                                    stroke="currentColor"
                                    strokeWidth="2"
                                    strokeLinecap="round"
                                    strokeLinejoin="round"
                                />
                            </svg>
                            <span>Редактировать</span>
                        </button>
                    </div>

                    <div className="profile-page__grid">
                        <div className="profile-page__left">
                            <section className="profile-card" aria-label="Карточка профиля">
                                <div className="profile-card__avatar" aria-hidden="true">
                                    <div className="profile-card__avatar-inner">
                                        <svg
                                            className="profile-card__avatar-icon"
                                            viewBox="0 0 24 24"
                                            fill="none"
                                            xmlns="http://www.w3.org/2000/svg"
                                        >
                                            <path d="M12 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8Z" />
                                            <path d="M5 20a7 7 0 0 1 14 0" />
                                        </svg>
                                    </div>
                                </div>

                                <div className="profile-card__name">{fullName}</div>
                                <div className="profile-card__email">{email}</div>

                                <div className="profile-card__status">
                                    <span className="profile-card__status-dot" aria-hidden="true" />
                                    <span className="profile-card__status-text">{valueOrDash(rolesText)}</span>
                                </div>
                            </section>

                            <section className="account-info" aria-label="Информация об аккаунте">
                                <h2 className="account-info__title">Информация об аккаунте</h2>

                                <div className="account-info__row">
                                    <div className="account-info__label">Зарегистрирован</div>
                                    <div className="account-info__value">{DASH}</div>
                                </div>

                                <div className="account-info__row">
                                    <div className="account-info__label">Количество питомцев</div>
                                    <div className="account-info__value">{DASH}</div>
                                </div>

                                <div className="account-info__row">
                                    <div className="account-info__label">Количество приемов</div>
                                    <div className="account-info__value">{DASH}</div>
                                </div>
                            </section>
                        </div>

                        <div className="profile-page__right">
                            <section className="base-info" aria-label="Базовая информация">
                                <h2 className="base-info__title">Базовая информация</h2>

                                <div className="base-info__fields">
                                    <div className="info-field">
                                        <div className="info-field__icon" aria-hidden="true">
                                            <svg viewBox="0 0 24 24" fill="none">
                                                <path d="M12 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8Z" />
                                                <path d="M5 20a7 7 0 0 1 14 0" />
                                            </svg>
                                        </div>
                                        <div className="info-field__meta">
                                            <div className="info-field__label">Имя</div>
                                            <div className="info-field__value">{firstName}</div>
                                        </div>
                                    </div>

                                    <div className="info-field">
                                        <div className="info-field__icon" aria-hidden="true">
                                            <svg viewBox="0 0 24 24" fill="none">
                                                <path d="M12 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8Z" />
                                                <path d="M5 20a7 7 0 0 1 14 0" />
                                            </svg>
                                        </div>
                                        <div className="info-field__meta">
                                            <div className="info-field__label">Фамилия</div>
                                            <div className="info-field__value">{lastName}</div>
                                        </div>
                                    </div>

                                    <div className="info-field">
                                        <div className="info-field__icon" aria-hidden="true">
                                            <svg viewBox="0 0 24 24" fill="none">
                                                <path d="M4 6h16" />
                                                <path d="M4 12h16" />
                                                <path d="M4 18h16" />
                                            </svg>
                                        </div>
                                        <div className="info-field__meta">
                                            <div className="info-field__label">Логин</div>
                                            <div className="info-field__value">{login}</div>
                                        </div>
                                    </div>

                                    <div className="info-field">
                                        <div className="info-field__icon" aria-hidden="true">
                                            <svg viewBox="0 0 24 24" fill="none">
                                                <rect x="3" y="5" width="18" height="14" rx="3" />
                                                <path d="M4.5 7.5L12 13l7.5-5.5" />
                                            </svg>
                                        </div>
                                        <div className="info-field__meta">
                                            <div className="info-field__label">Email</div>
                                            <div className="info-field__value">{email}</div>
                                        </div>
                                    </div>

                                    <div className="info-field">
                                        <div className="info-field__icon" aria-hidden="true">
                                            <svg viewBox="0 0 24 24" fill="none">
                                                <path d="M22 16.92v3a2 2 0 0 1-2.18 2A19.86 19.86 0 0 1 3 5.18 2 2 0 0 1 5.11 3h3a2 2 0 0 1 2 1.72c.12.86.31 1.7.57 2.5a2 2 0 0 1-.45 2.11L9.09 10.91a16 16 0 0 0 4 4l1.58-1.14a2 2 0 0 1 2.11-.45c.8.26 1.64.45 2.5.57A2 2 0 0 1 22 16.92Z" />
                                            </svg>
                                        </div>
                                        <div className="info-field__meta">
                                            <div className="info-field__label">Номер телефона</div>
                                            <div className="info-field__value">{phone}</div>
                                        </div>
                                    </div>
                                </div>
                            </section>

                            <section className="address-info" aria-label="Адрес">
                                <h2 className="address-info__title">Адрес</h2>

                                <div className="address-info__fields">
                                    <div className="info-field">
                                        <div className="info-field__icon" aria-hidden="true">
                                            <svg viewBox="0 0 24 24" fill="none">
                                                <path d="M12 21s7-4.35 7-11a7 7 0 1 0-14 0c0 6.65 7 11 7 11Z" />
                                                <path d="M12 10a2 2 0 1 0 0-4 2 2 0 0 0 0 4Z" />
                                            </svg>
                                        </div>
                                        <div className="info-field__meta">
                                            <div className="info-field__label">Улица</div>
                                            <div className="info-field__value">{DASH}</div>
                                        </div>
                                    </div>

                                    <div className="info-field">
                                        <div className="info-field__icon" aria-hidden="true">
                                            <svg viewBox="0 0 24 24" fill="none">
                                                <path d="M12 21s7-4.35 7-11a7 7 0 1 0-14 0c0 6.65 7 11 7 11Z" />
                                                <path d="M12 10a2 2 0 1 0 0-4 2 2 0 0 0 0 4Z" />
                                            </svg>
                                        </div>
                                        <div className="info-field__meta">
                                            <div className="info-field__label">Город</div>
                                            <div className="info-field__value">{DASH}</div>
                                        </div>
                                    </div>
                                </div>
                            </section>
                        </div>
                    </div>
                </main>

                <AppFooter />
            </div>
        </div>
    )
}

export default ProfilePage
