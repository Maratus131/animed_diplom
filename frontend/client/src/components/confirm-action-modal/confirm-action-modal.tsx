import * as Dialog from '@radix-ui/react-dialog'
import './confirm-action-modal.css'

type ConfirmActionModalProps = {
	open: boolean
	title: string
	description?: string
	confirmText?: string
	cancelText?: string
	isLoading?: boolean
	onOpenChange: (open: boolean) => void
	onConfirm: () => void | Promise<void>
}

function ConfirmActionModal({
	open,
	title,
	description,
	confirmText = 'Подтвердить',
	cancelText = 'Отмена',
	isLoading = false,
	onOpenChange,
	onConfirm,
}: ConfirmActionModalProps) {
	return (
		<Dialog.Root open={open} onOpenChange={onOpenChange}>
			<Dialog.Portal>
				<Dialog.Overlay className="confirm-action-modal__overlay" />
				<Dialog.Content className="confirm-action-modal__content">
					<Dialog.Title className="confirm-action-modal__title">{title}</Dialog.Title>

					{description ? (
						<Dialog.Description className="confirm-action-modal__description">
							{description}
						</Dialog.Description>
					) : null}

					<div className="confirm-action-modal__actions">
						<Dialog.Close asChild>
							<button
								type="button"
								className="confirm-action-modal__button confirm-action-modal__button--ghost"
								disabled={isLoading}
							>
								{cancelText}
							</button>
						</Dialog.Close>
						<button
							type="button"
							className="confirm-action-modal__button confirm-action-modal__button--danger"
							onClick={() => void onConfirm()}
							disabled={isLoading}
						>
							{isLoading ? 'Загрузка...' : confirmText}
						</button>
					</div>
				</Dialog.Content>
			</Dialog.Portal>
		</Dialog.Root>
	)
}

export default ConfirmActionModal

