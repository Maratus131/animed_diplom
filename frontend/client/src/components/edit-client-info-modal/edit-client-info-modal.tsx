import { ChangeEvent, FormEvent, useEffect, useMemo, useState } from 'react'
import './edit-client-info-modal.css'
import { EditClientFormData, EditClientInfoModalProps } from '../../types/edit-info'

function normalizeFieldValue(value?: string): string {
    return value?.trim() ?? ''
}

function createInitialFormState(initialData: Partial<EditClientFormData>): EditClientFormData {
    return {
        first_name: normalizeFieldValue(initialData.first_name),
        last_name: normalizeFieldValue(initialData.last_name),
        email: normalizeFieldValue(initialData.email),
        phone_number: normalizeFieldValue(initialData.phone_number),
    }
}

function EditClientInfoModal({
    isOpen,
    isSubmitting = false,
    errorMessage,
    initialData,
    onClose,
    onSubmit,
}: EditClientInfoModalProps) {
    const initialFormState = useMemo(() => createInitialFormState(initialData), [initialData])
    const [formData, setFormData] = useState<EditClientFormData>(initialFormState)

    useEffect(() => {
        if (!isOpen) {
            return
        }

        setFormData(initialFormState)
    }, [isOpen, initialFormState])

    useEffect(() => {
        if (!isOpen) {
            return
        }

        const previousOverflow = document.body.style.overflow
        document.body.style.overflow = 'hidden'
        const handleEscClose = (event: KeyboardEvent) => {
            if (event.key === 'Escape' && !isSubmitting) {
                onClose()
            }
        }

        window.addEventListener('keydown', handleEscClose)
        return () => {
            document.body.style.overflow = previousOverflow
            window.removeEventListener('keydown', handleEscClose)
        }
    }, [isOpen, isSubmitting, onClose])

    if (!isOpen) {
        return null
    }

    const handleFieldChange = (event: ChangeEvent<HTMLInputElement>) => {
        const { name, value } = event.target
        setFormData((prevState) => ({
            ...prevState,
            [name]: value,
        }))
    }

    const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
        event.preventDefault()
        onSubmit({
            first_name: formData.first_name.trim(),
            last_name: formData.last_name.trim(),
            email: formData.email.trim(),
            phone_number: formData.phone_number.trim(),
        })
    }

    return (
        <div className="edit-client-modal" role="dialog" aria-modal="true" aria-labelledby="edit-client-modal-title">
            <div className="edit-client-modal__backdrop" onClick={!isSubmitting ? onClose : undefined} />
            <div className="edit-client-modal__dialog">
                <div className="edit-client-modal__header">
                    <h2 className="edit-client-modal__title" id="edit-client-modal-title">
                        Редактирование профиля
                    </h2>
                    <button
                        className="edit-client-modal__close"
                        type="button"
                        aria-label="Закрыть окно редактирования"
                        onClick={onClose}
                        disabled={isSubmitting}
                    >
                        <svg viewBox="0 0 24 24" fill="none" aria-hidden="true">
                            <line x1="6" y1="6" x2="18" y2="18" />
                            <line x1="18" y1="6" x2="6" y2="18" />
                        </svg>
                    </button>
                </div>
            </div>
            <form className="edit-client-modal__form" onSubmit={handleSubmit}>
                <div className="edit-client-modal__grid">
                    <label className="edit-client-modal__field">
                        <span className="edit-client-modal__field-label">Имя</span>
                        <input
                            className="edit-client-modal__field-input"
                            type="text"
                            name="first_name"
                            value={formData.first_name}
                            onChange={handleFieldChange}
                            placeholder="Введите имя"
                            required
                            disabled={isSubmitting}
                        />
                    </label>
                    <label className="edit-client-modal__field">
                        <span className="edit-client-modal__field-label">Email</span>
                        <input
                            className="edit-client-modal__field-input"
                            type="email"
                            name="email"
                            value={formData.email}
                            onChange={handleFieldChange}
                            placeholder="example@mail.com"
                            required
                            disabled={isSubmitting}
                        />
                    </label>
                    <label className="edit-client-modal__field">
                        <span className="edit-client-modal__field-label">Телефон</span>
                        <input
                            className="edit-client-modal__field-input"
                            type="tel"
                            name="phone_number"
                            value={formData.phone_number}
                            onChange={handleFieldChange}
                            placeholder="+7 (900) 000-00-00"
                            required
                            disabled={isSubmitting}
                        />
                    </label>
                </div>
                {errorMessage ? <p className="edit-client-modal__error">{errorMessage}</p> : null}
                <div className="edit-client-modal__actions">
                    <button
                        className="edit-client-modal__button edit-client-modal__button--ghost"
                        type="button"
                        onClick={onClose}
                        disabled={isSubmitting}
                    >
                        Отмена
                    </button>
                    <button className="edit-client-modal__button edit-client-modal__button--primary" type="submit" disabled={isSubmitting}>
                        {isSubmitting ? 'Сохранение...' : 'Сохранить'}
                    </button>
                </div>
            </form>
        </div>
    )
}

export default EditClientInfoModal