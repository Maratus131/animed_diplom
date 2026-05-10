import * as Dialog from '@radix-ui/react-dialog'
import './edit-profile-modal.css'
import { EditClientFormData } from '../../types/edit-info'
import { FormEvent } from 'react'

type Props = {
    open: boolean
    onOpenChange: (open: boolean) => void
    first_name: string
    last_name: string
    email: string
    phone: string
    onSubmit: (data: EditClientFormData) => void
}

function EditProfileModal({
    open,
    onOpenChange,
    first_name,
    last_name,
    email,
    phone,
    onSubmit,
}: Props) {
    const handleSubmit = (evt: FormEvent<HTMLFormElement>) => {
        evt.preventDefault()
        const formData = new FormData(evt.currentTarget)
        onSubmit({
            first_name: String(formData.get('first_name') ?? '').trim(),
            last_name: String(formData.get('last_name') ?? '').trim(),
            email: String(formData.get('email') ?? '').trim(),
            phone_number: String(formData.get('phone_number') ?? '').trim(),
        })
    }

    return (
        <Dialog.Root open={open} onOpenChange={onOpenChange}>
            <Dialog.Portal>
                <Dialog.Overlay className="edit-profile-modal__overlay" />
                <Dialog.Content className="edit-profile-modal__content">
                    <Dialog.Title className="edit-profile-modal__title">
                        Редактирование профиля
                    </Dialog.Title>

                    <Dialog.Description className="edit-profile-modal__description">
                        Измените основные данные профиля
                    </Dialog.Description>

                    <form className="edit-profile-modal__form" onSubmit={handleSubmit}>
                        <label className="edit-profile-modal__field">
                            <span>Имя</span>
                            <input className="app-field-input" name="first_name" defaultValue={first_name} placeholder="Имя" />
                        </label>

                        <label className="edit-profile-modal__field">
                            <span>Фамилия</span>
                            <input className="app-field-input" name="last_name" defaultValue={last_name} placeholder="Фамилия" />
                        </label>

                        <label className="edit-profile-modal__field">
                            <span>Email</span>
                            <input className="app-field-input" name="email" type="email" defaultValue={email} placeholder="Email" />
                        </label>

                        <label className="edit-profile-modal__field">
                            <span>Телефон</span>
                            <input className="app-field-input" name="phone_number" defaultValue={phone} placeholder="Телефон" />
                        </label>

                        <div className="edit-profile-modal__actions">
                            <Dialog.Close asChild>
                                <button type="button" className="edit-profile-modal__button edit-profile-modal__button--ghost">
                                    Отмена
                                </button>
                            </Dialog.Close>

                            <button type="submit" className="edit-profile-modal__button edit-profile-modal__button--primary">
                                Сохранить
                            </button>
                        </div>
                    </form>

                    <Dialog.Close asChild>
                        <button
                            type="button"
                            className="edit-profile-modal__close"
                            aria-label="Закрыть"
                        >
                            ×
                        </button>
                    </Dialog.Close>
                </Dialog.Content>
            </Dialog.Portal>
        </Dialog.Root>
    )
}

export default EditProfileModal
