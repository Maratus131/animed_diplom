import * as Dialog from '@radix-ui/react-dialog'
import { FormEvent, useMemo, useState } from 'react'
import { AddDiaryNoteFormData } from '../../types/pet-info'
import './add-diary-note-modal.css'

type AddDiaryNoteModalProps = {
	open: boolean
	onOpenChange: (open: boolean) => void
	onSubmit: (data: AddDiaryNoteFormData) => Promise<void> | void
}

function AddDiaryNoteModal({
	open,
	onOpenChange,
	onSubmit,
}: AddDiaryNoteModalProps) {
	const [isSubmitting, setIsSubmitting] = useState(false)
	const defaultDate = useMemo(() => {
		const today = new Date()
		const year = today.getFullYear()
		const month = String(today.getMonth() + 1).padStart(2, '0')
		const day = String(today.getDate()).padStart(2, '0')

		return `${year}-${month}-${day}`
	}, [])

	const handleSubmit = async (evt: FormEvent<HTMLFormElement>) => {
		evt.preventDefault()

		const formData = new FormData(evt.currentTarget)
		setIsSubmitting(true)

		try {
			await onSubmit({
				date: defaultDate,
				note: String(formData.get('note') ?? '').trim(),
			})
		} finally {
			setIsSubmitting(false)
		}
	}

	return (
		<Dialog.Root open={open} onOpenChange={onOpenChange}>
			<Dialog.Portal>
				<Dialog.Overlay className="add-diary-note-modal__overlay" />
				<Dialog.Content className="add-diary-note-modal__content">
					<Dialog.Title className="add-diary-note-modal__title">
						Добавить запись в дневник
					</Dialog.Title>

					<Dialog.Description className="add-diary-note-modal__description">
						Напишите заметку о питомце.
					</Dialog.Description>

					<form className="add-diary-note-modal__form" onSubmit={handleSubmit}>
						<label className="add-diary-note-modal__field">
							<span>Запись</span>
							<textarea
								name="note"
								rows={5}
								placeholder="Напишите заметку"
								required
							/>
						</label>

						<div className="add-diary-note-modal__actions">
							<Dialog.Close asChild>
								<button
									type="button"
									className="add-diary-note-modal__button add-diary-note-modal__button--ghost"
								>
									Отмена
								</button>
							</Dialog.Close>

							<button
								type="submit"
								className="add-diary-note-modal__button add-diary-note-modal__button--primary"
								disabled={isSubmitting}
							>
								{isSubmitting ? 'Сохранение...' : 'Сохранить'}
							</button>
						</div>
					</form>

					<Dialog.Close asChild>
						<button
							type="button"
							className="add-diary-note-modal__close"
							aria-label="Закрыть"
						>
							x
						</button>
					</Dialog.Close>
				</Dialog.Content>
			</Dialog.Portal>
		</Dialog.Root>
	)
}

export default AddDiaryNoteModal

