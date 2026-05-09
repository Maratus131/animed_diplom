import { useState, type FormEvent } from 'react'
import { Link } from 'react-router-dom'
import { AuthLayout } from '../../components/auth-layout/auth-layout'
import { api } from '../../services/api'
import { APIRoute, AppRoute } from '../../const'
import { processErrorHandle } from '../../services/process-error-handle'

function ForgotPasswordPage() {
  const [email, setEmail] = useState('')
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [success, setSuccess] = useState(false)

  const handleSubmit = async (evt: FormEvent<HTMLFormElement>) => {
    evt.preventDefault()
    const trimmed = email.trim()
    if (!trimmed) {
      return
    }

    setIsSubmitting(true)
    try {
      await api.post(APIRoute.PasswordResetRequest, { email: trimmed })
      setSuccess(true)
    } catch (error) {
      processErrorHandle(error instanceof Error ? error.message : 'Не удалось отправить письмо')
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <AuthLayout mode="login">
      {success ? (
        <p className="auth-form__hint" style={{ marginTop: 0 }}>
          Если такой email зарегистрирован, мы отправили ссылку для сброса пароля. Ссылка действует 15 минут.
        </p>
      ) : (
        <p className="auth-form__hint" style={{ marginTop: 0 }}>
          Введите email, указанный при регистрации. Мы отправим ссылку для сброса пароля (на 15 минут).
        </p>
      )}

      <form className="auth-form" onSubmit={handleSubmit}>
        <div className="auth-form__fields">
          <label className="auth-form__field">
            <span className="auth-form__label">Email</span>
            <span className="auth-form__control">
              <span className="auth-form__icon" aria-hidden="true">
                <svg viewBox="0 0 24 24" fill="none">
                  <rect x="3" y="5" width="18" height="14" rx="3" />
                  <path d="M4.5 7.5L12 13l7.5-5.5" />
                </svg>
              </span>
              <input
                className="auth-form__input"
                type="email"
                name="email"
                placeholder="Введите email"
                value={email}
                onChange={(event) => setEmail(event.target.value)}
                required
              />
            </span>
          </label>
        </div>

        <button className="auth-form__submit auth-form__submit--login" type="submit" disabled={isSubmitting}>
          {isSubmitting ? 'Отправка...' : 'Отправить ссылку'}
        </button>

        <p className="auth-form__footer">
          <Link to={AppRoute.Login} className="auth-form__footer-link">
            Вернуться ко входу
          </Link>
        </p>
      </form>
    </AuthLayout>
  )
}

export default ForgotPasswordPage

