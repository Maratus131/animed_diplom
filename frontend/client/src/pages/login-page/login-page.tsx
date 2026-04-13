import { Navigate } from 'react-router-dom'
import { AuthLayout } from '../../components/auth-layout/auth-layout'
import { LoginForm } from '../../components/login-form/login-form'
import { useAppSelector } from '../../hooks'
import { getAuthorizationStatus } from '../../store/selectors'
import { AppRoute, AuthorizationStatus } from '../../const'

function LoginPage() {
  const authorizationStatus = useAppSelector(getAuthorizationStatus)

  if (authorizationStatus === AuthorizationStatus.Auth) {
    return <Navigate to={AppRoute.Profile} />
  }

  return (
    <AuthLayout mode="login">
      <LoginForm />
    </AuthLayout>
  )
}

export { LoginPage }