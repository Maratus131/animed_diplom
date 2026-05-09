import { Empty } from 'antd'
import { FormEvent, useMemo, useState } from 'react'
import { RegisterClientRequest } from '../../../types/auth'
import type { AdminUserOption } from '../../../types/doctor'
import './clients-management.css'

type ClientsManagementProps = {
  users: AdminUserOption[]
  onCreateClient: (payload: RegisterClientRequest) => Promise<{ success: boolean; message?: string }>
}

function generateTemporaryPassword(length: number) {
  const alphabet = 'ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnopqrstuvwxyz23456789'
  let password = ''

  for (let i = 0; i < length; i += 1) {
    password += alphabet[Math.floor(Math.random() * alphabet.length)]
  }

  return password
}

function ClientsManagement({ users, onCreateClient }: ClientsManagementProps) {
  const [firstName, setFirstName] = useState('')
  const [lastName, setLastName] = useState('')
  const [phoneNumber, setPhoneNumber] = useState('')
  const [email, setEmail] = useState('')
  const [login, setLogin] = useState('')
  const [password, setPassword] = useState('')
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [errorMessage, setErrorMessage] = useState('')
  const [createdCredentials, setCreatedCredentials] = useState<{
    login: string
    password: string
  } | null>(null)

  const clientUsers = users.filter((user) => user.roles.includes('Client'))
  const sortedClientUsers = useMemo(
    () => [...clientUsers].sort((left, right) => left.login.localeCompare(right.login)),
    [clientUsers],
  )

  const handleGenerateCredentials = () => {
    const phoneDigits = phoneNumber.replace(/\D/g, '')
    if (phoneDigits.length !== 11) {
      setErrorMessage('Для генерации логина нужен телефон из 11 цифр.')
      return
    }

    setErrorMessage('')
    setLogin(`client${phoneDigits}`)
    setPassword(generateTemporaryPassword(10))
  }

  const handleCreateClient = async (evt: FormEvent<HTMLFormElement>) => {
    evt.preventDefault()
    if (isSubmitting) {
      return
    }

    const normalizedFirstName = firstName.trim()
    const normalizedLastName = lastName.trim()
    const phoneDigits = phoneNumber.replace(/\D/g, '')

    if (!normalizedFirstName || !normalizedLastName) {
      setErrorMessage('Заполните имя и фамилию клиента.')
      return
    }

    if (phoneDigits.length !== 11) {
      setErrorMessage('Телефон должен содержать 11 цифр.')
      return
    }

    const normalizedLogin = login.trim().length > 0 ? login.trim() : `client${phoneDigits}`
    const normalizedPassword = password.trim().length > 0 ? password.trim() : generateTemporaryPassword(10)
    const normalizedEmail = email.trim().length > 0 ? email.trim() : `${normalizedLogin}@animed.local`

    if (normalizedPassword.length < 8) {
      setErrorMessage('Пароль должен быть не короче 8 символов.')
      return
    }

    setIsSubmitting(true)
    setErrorMessage('')

    const result = await onCreateClient({
      firstName: normalizedFirstName,
      lastName: normalizedLastName,
      phoneNumber: phoneDigits,
      email: normalizedEmail,
      login: normalizedLogin,
      password: normalizedPassword,
    })

    setIsSubmitting(false)

    if (!result.success) {
      setCreatedCredentials(null)
      setErrorMessage(result.message ?? 'Не удалось создать аккаунт клиента.')
      return
    }

    setCreatedCredentials({ login: normalizedLogin, password: normalizedPassword })
    setFirstName('')
    setLastName('')
    setPhoneNumber('')
    setEmail('')
    setLogin('')
    setPassword('')
  }

  return (
    <div className="clients-management">
      <section className="admin-page__panel" aria-label="Создание клиента">
        <div className="admin-page__panel-head">
          <div>
            <h2 className="admin-page__panel-title">Новый клиент</h2>
            <p className="admin-page__panel-text">
              Для быстрого оформления на стойке регистрации.
            </p>
          </div>
        </div>

        <form className="clients-management__form" onSubmit={handleCreateClient}>
          <div className="clients-management__grid">
            <label>
              <span>Имя</span>
              <input
                className="app-field-input"
                value={firstName}
                onChange={(evt) => setFirstName(evt.target.value)}
                placeholder="Иван"
                required
              />
            </label>

            <label>
              <span>Фамилия</span>
              <input
                className="app-field-input"
                value={lastName}
                onChange={(evt) => setLastName(evt.target.value)}
                placeholder="Иванов"
                required
              />
            </label>

            <label>
              <span>Телефон</span>
              <input
                className="app-field-input"
                value={phoneNumber}
                onChange={(evt) => setPhoneNumber(evt.target.value)}
                placeholder="79001234567"
                required
              />
            </label>

            <label>
              <span>Email (опционально)</span>
              <input
                className="app-field-input"
                value={email}
                onChange={(evt) => setEmail(evt.target.value)}
                placeholder="client@example.com"
                type="email"
              />
            </label>

            <label>
              <span>Логин</span>
              <input
                className="app-field-input"
                value={login}
                onChange={(evt) => setLogin(evt.target.value)}
                placeholder="client79001234567"
              />
            </label>

            <label>
              <span>Пароль</span>
              <input
                className="app-field-input"
                value={password}
                onChange={(evt) => setPassword(evt.target.value)}
                placeholder="Сгенерируйте или задайте вручную"
                type="text"
              />
            </label>
          </div>

          {errorMessage && <p className="clients-management__error">{errorMessage}</p>}

          {createdCredentials && (
            <div className="clients-management__credentials" role="status">
              <p>Аккаунт создан. Передайте клиенту данные для входа:</p>
              <p>
                Логин: <b>{createdCredentials.login}</b>
              </p>
              <p>
                Временный пароль: <b>{createdCredentials.password}</b>
              </p>
            </div>
          )}

          <div className="admin-page__actions">
            <button
              className="admin-page__button admin-page__button--ghost"
              type="button"
              onClick={handleGenerateCredentials}
              disabled={isSubmitting}
            >
              Сгенерировать логин и пароль
            </button>
            <button
              className="admin-page__button admin-page__button--primary"
              type="submit"
              disabled={isSubmitting}
            >
              {isSubmitting ? 'Создание...' : 'Создать клиента'}
            </button>
          </div>
        </form>
      </section>

      <section className="admin-page__panel" aria-label="Список клиентов">
        {sortedClientUsers.length === 0 ? (
          <Empty description="Клиенты не найдены" />
        ) : (
          <div className="admin-page__doctor-list">
            {sortedClientUsers.map((user) => (
              <div key={user.id} className="admin-page__doctor-card">
                <strong>{user.login}</strong>
                <span>{user.roles.join(', ')}</span>
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  )
}

export default ClientsManagement
