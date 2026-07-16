import { AuthLayout } from '../../components/auth-layout/auth-layout'
import { RegisterForm } from '../../components/register-form/register-form'

function RegisterPage() {
	return (
		<AuthLayout mode="register">
			<RegisterForm />
		</AuthLayout>
	)
}

export { RegisterPage }
