import { AuthLayout } from '../../components/auth-layout/auth-layout'
import { LoginForm } from '../../components/login-form/login-form'

function LoginPage() {
	return (
		<AuthLayout mode="login">
			<LoginForm />
		</AuthLayout>
	)
}

export { LoginPage }
