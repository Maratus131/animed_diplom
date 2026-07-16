import * as Dialog from '@radix-ui/react-dialog'
import { FormEvent, useEffect, useState } from 'react'
import './guest-appointment-request-modal.css'

export type GuestAppointmentRequestPayload = {
	fullName: string
	phoneNumber: string
	chatSummary?: string | null
}

type GuestAppointmentRequestModalProps = {
	open: boolean
	onOpenChange: (open: boolean) => void
	initialComment?: string | null
	onSubmit?: (payload: GuestAppointmentRequestPayload) => Promise<void> | void
}

function GuestAppointmentRequestModal({
	open,
	onOpenChange,
	initialComment,
	onSubmit,
}: GuestAppointmentRequestModalProps) {
	const [isSubmitting, setIsSubmitting] = useState(false)
	const [errorMessage, setErrorMessage] = useState('')
	const [isSuccess, setIsSuccess] = useState(false)
	const [comment, setComment] = useState('')

	useEffect(() => {
		if (!open) {
			setErrorMessage('')
			setIsSuccess(false)
			setIsSubmitting(false)
			setComment('')
			return
		}

		setComment(initialComment ?? '')
	}, [initialComment, open])

	const handleSubmit = async (evt: FormEvent<HTMLFormElement>) => {
		evt.preventDefault()
		if (isSubmitting) {
			return
		}

		const formData = new FormData(evt.currentTarget)
		const fullName = String(formData.get('fullName') ?? '').trim()
		const phoneNumber = String(formData.get('phoneNumber') ?? '').trim()
		const chatSummary = comment.trim()
		const digits = phoneNumber.replace(/\D/g, '')

		if (!fullName) {
			setErrorMessage('\u0412\u0432\u0435\u0434\u0438\u0442\u0435 \u0432\u0430\u0448\u0435 \u0438\u043c\u044f.')
			return
		}

		if (digits.length < 10) {
			setErrorMessage('\u0412\u0432\u0435\u0434\u0438\u0442\u0435 \u043a\u043e\u0440\u0440\u0435\u043a\u0442\u043d\u044b\u0439 \u043d\u043e\u043c\u0435\u0440 \u0442\u0435\u043b\u0435\u0444\u043e\u043d\u0430.')
			return
		}

		setErrorMessage('')
		setIsSubmitting(true)

		try {
			await onSubmit?.({ fullName, phoneNumber, chatSummary })
			setIsSuccess(true)
		} catch (error) {
			setErrorMessage(error instanceof Error ? error.message : '\u041d\u0435 \u0443\u0434\u0430\u043b\u043e\u0441\u044c \u043e\u0442\u043f\u0440\u0430\u0432\u0438\u0442\u044c \u0437\u0430\u044f\u0432\u043a\u0443.')
		} finally {
			setIsSubmitting(false)
		}
	}

	return (
		<Dialog.Root open={open} onOpenChange={onOpenChange}>
			<Dialog.Portal>
				<Dialog.Overlay className="guest-appointment-request-modal__overlay" />
				<Dialog.Content className="guest-appointment-request-modal__content">
					<Dialog.Title className="guest-appointment-request-modal__title">
						{'\u0417\u0430\u044f\u0432\u043a\u0430 \u043d\u0430 \u043f\u0440\u0438\u0435\u043c'}
					</Dialog.Title>
					<Dialog.Description className="guest-appointment-request-modal__description">
						{'\u041e\u0441\u0442\u0430\u0432\u044c\u0442\u0435 \u0438\u043c\u044f \u0438 \u043d\u043e\u043c\u0435\u0440 \u0442\u0435\u043b\u0435\u0444\u043e\u043d\u0430. \u0410\u0434\u043c\u0438\u043d\u0438\u0441\u0442\u0440\u0430\u0442\u043e\u0440 \u0441\u0432\u044f\u0436\u0435\u0442\u0441\u044f \u0441 \u0432\u0430\u043c\u0438 \u0434\u043b\u044f \u0437\u0430\u043f\u0438\u0441\u0438.'}
					</Dialog.Description>

					{isSuccess ? (
						<div className="guest-appointment-request-modal__success">
							<p>{'\u0421\u043f\u0430\u0441\u0438\u0431\u043e! \u0417\u0430\u044f\u0432\u043a\u0430 \u043f\u0440\u0438\u043d\u044f\u0442\u0430.'}</p>
							<p>{'\u041c\u044b \u0441\u0432\u044f\u0436\u0435\u043c\u0441\u044f \u0441 \u0432\u0430\u043c\u0438 \u0432 \u0431\u043b\u0438\u0436\u0430\u0439\u0448\u0435\u0435 \u0432\u0440\u0435\u043c\u044f.'}</p>
						</div>
					) : (
						<form className="guest-appointment-request-modal__form" onSubmit={handleSubmit}>
							<label className="guest-appointment-request-modal__field">
								<span>{'\u0412\u0430\u0448\u0435 \u0438\u043c\u044f'}</span>
								<input
									className="app-field-input"
									name="fullName"
									placeholder={'\u041d\u0430\u043f\u0440\u0438\u043c\u0435\u0440, \u041c\u0430\u0440\u0438\u044f'}
									autoComplete="name"
									required
								/>
							</label>

							<label className="guest-appointment-request-modal__field">
								<span>{'\u041d\u043e\u043c\u0435\u0440 \u0442\u0435\u043b\u0435\u0444\u043e\u043d\u0430'}</span>
								<input
									className="app-field-input"
									name="phoneNumber"
									placeholder="+7 (___) ___-__-__"
									autoComplete="tel"
									required
								/>
							</label>

							<label className="guest-appointment-request-modal__field">
								<span>Комментарий</span>
								<textarea
									className="app-field-textarea guest-appointment-request-modal__comment"
									name="comment"
									placeholder="Например: нужна вакцинация или консультация по симптомам"
									value={comment}
									onChange={(evt) => setComment(evt.target.value)}
									rows={4}
								/>
							</label>

							{errorMessage && (
								<p className="guest-appointment-request-modal__error" role="alert">
									{errorMessage}
								</p>
							)}

							<div className="guest-appointment-request-modal__actions">
								<Dialog.Close asChild>
									<button
										type="button"
										className="guest-appointment-request-modal__button guest-appointment-request-modal__button--ghost"
										disabled={isSubmitting}
									>
										{'\u041e\u0442\u043c\u0435\u043d\u0430'}
									</button>
								</Dialog.Close>

								<button
									type="submit"
									className="guest-appointment-request-modal__button guest-appointment-request-modal__button--primary"
									disabled={isSubmitting}
								>
									{isSubmitting ? '\u041e\u0442\u043f\u0440\u0430\u0432\u043a\u0430...' : '\u041e\u0442\u043f\u0440\u0430\u0432\u0438\u0442\u044c \u0437\u0430\u044f\u0432\u043a\u0443'}
								</button>
							</div>
						</form>
					)}

					{isSuccess && (
						<div className="guest-appointment-request-modal__actions guest-appointment-request-modal__actions--single">
							<Dialog.Close asChild>
								<button
									type="button"
									className="guest-appointment-request-modal__button guest-appointment-request-modal__button--primary"
								>
									{'\u0417\u0430\u043a\u0440\u044b\u0442\u044c'}
								</button>
							</Dialog.Close>
						</div>
					)}

					<Dialog.Close asChild>
						<button
							type="button"
							className="guest-appointment-request-modal__close"
							aria-label={'\u0417\u0430\u043a\u0440\u044b\u0442\u044c'}
						>
							×
						</button>
					</Dialog.Close>
				</Dialog.Content>
			</Dialog.Portal>
		</Dialog.Root>
	)
}

export default GuestAppointmentRequestModal
