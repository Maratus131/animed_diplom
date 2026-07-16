import { Navigate } from 'react-router-dom'
import { AuthLayout } from '../../components/auth-layout/auth-layout'
import { LoginForm } from '../../components/login-form/login-form'
import { useAppSelector } from '../../hooks'
import { getAuthorizationStatus, getUserData } from '../../store/selectors'
import { AuthorizationStatus } from '../../const'
import { getAuthorizedHomeRoute } from '../../utils/routing'

function LoginPage() {
  const authorizationStatus = useAppSelector(getAuthorizationStatus)
  const user = useAppSelector(getUserData)

  if (authorizationStatus === AuthorizationStatus.Auth) {
    return <Navigate to={getAuthorizedHomeRoute(user)} />
  }

  return (
    <AuthLayout mode="login">
      <LoginForm />
    </AuthLayout>
  )
}

export { LoginPage }
