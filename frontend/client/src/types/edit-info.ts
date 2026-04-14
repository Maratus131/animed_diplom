export type EditClientFormData = {
    first_name: string,
    last_name: string,
    email: string,
    phone_number: string
}

export type EditClientInfoModalProps = {
    isOpen: boolean,
    isSubmitting?: boolean,
    errorMessage?: string | null,
    initialData: Partial<EditClientFormData>,
    onClose: () => void,
    onSubmit: (data: EditClientFormData) => void
}