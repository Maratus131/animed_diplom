import { Empty } from 'antd'
import { type FormEvent, useEffect, useMemo, useState } from 'react'
import ConfirmActionModal from '../../confirm-action-modal/confirm-action-modal'
import type {
	AdminUserOption,
	DoctorDto,
	DoctorFormData,
	SpecializationOption,
} from '../../../types/doctor'

type DoctorsManagementProps = {
	doctors: DoctorDto[]
	selectedDoctorId: string | null
	specializations: SpecializationOption[]
	users: AdminUserOption[]
	onSelectDoctor: (doctorId: string) => void
	onCreateDoctor: (payload: DoctorFormData) => Promise<string | null>
	onUpdateDoctor: (doctorId: string, payload: DoctorFormData) => Promise<boolean>
	onDeleteDoctor: (doctorId: string) => Promise<boolean>
}

function DoctorsManagement({
	doctors,
	selectedDoctorId,
	specializations,
	users,
	onSelectDoctor,
	onCreateDoctor,
	onUpdateDoctor,
	onDeleteDoctor,
}: DoctorsManagementProps) {
	const [isCreateMode, setIsCreateMode] = useState(doctors.length === 0)
	const [isSubmitting, setIsSubmitting] = useState(false)
	const [isDeleteConfirmOpen, setIsDeleteConfirmOpen] = useState(false)
	const [selectedAvatarFile, setSelectedAvatarFile] = useState<File | null>(null)
	const [avatarPreviewUrl, setAvatarPreviewUrl] = useState<string | null>(null)
	const [formValues, setFormValues] = useState({
		first_name: '',
		last_name: '',
		specialization_id: String(specializations[0]?.id ?? ''),
		user_id: '',
		login: '',
		password: '',
	})

	const selectedDoctor = useMemo(
		() => doctors.find((doctor) => doctor.doctor_id === selectedDoctorId) ?? null,
		[doctors, selectedDoctorId],
	)

	useEffect(() => {
		if (selectedAvatarFile) {
			const objectUrl = URL.createObjectURL(selectedAvatarFile)
			setAvatarPreviewUrl(objectUrl)

			return () => {
				URL.revokeObjectURL(objectUrl)
			}
		}

		if (selectedDoctor && !isCreateMode && selectedDoctor.avatar) {
			setAvatarPreviewUrl(selectedDoctor.avatar)
			return
		}

		setAvatarPreviewUrl(null)
	}, [isCreateMode, selectedAvatarFile, selectedDoctor])

	useEffect(() => {
		if (isCreateMode) {
			setFormValues({
				first_name: '',
				last_name: '',
				specialization_id: String(specializations[0]?.id ?? ''),
				user_id: '',
				login: '',
				password: '',
			})
			setSelectedAvatarFile(null)
			return
		}

		if (selectedDoctor) {
			setFormValues({
				first_name: selectedDoctor.first_name,
				last_name: selectedDoctor.last_name,
				specialization_id: String(selectedDoctor.specialization_id),
				user_id: selectedDoctor.user_id ?? '',
				login: '',
				password: '',
			})
			setSelectedAvatarFile(null)
			return
		}

		setFormValues({
			first_name: '',
			last_name: '',
			specialization_id: String(specializations[0]?.id ?? ''),
			user_id: '',
			login: '',
			password: '',
		})
		setSelectedAvatarFile(null)
	}, [isCreateMode, selectedDoctor, specializations])

	const handleInputChange = (field: keyof typeof formValues, value: string) => {
		setFormValues((prev) => ({ ...prev, [field]: value }))
	}

	const handleSubmit = async (evt: FormEvent<HTMLFormElement>) => {
		evt.preventDefault()

		if (!formValues.first_name.trim() || !formValues.last_name.trim()) {
			alert('Пожалуйста, заполните имя и фамилию')
			return
		}

		if (!formValues.specialization_id) {
			alert('Пожалуйста, выберите специализацию')
			return
		}

		if (isCreateMode && !formValues.user_id && (!formValues.login.trim() || !formValues.password.trim())) {
			alert('При создании врача необходимо указать login и password')
			return
		}

		if (isCreateMode && !formValues.user_id && formValues.password.trim().length < 8) {
			alert('Пароль должен быть не короче 8 символов')
			return
		}

		const payload: DoctorFormData = {
			first_name: formValues.first_name.trim(),
			last_name: formValues.last_name.trim(),
			specialization_id: Number(formValues.specialization_id),
			user_id: formValues.user_id ? formValues.user_id : null,
			avatar: selectedAvatarFile,
		}

		const createPayload: DoctorFormData = isCreateMode && !formValues.user_id
			? { ...payload, login: formValues.login.trim(), password: formValues.password.trim() }
			: payload

		setIsSubmitting(true)
		try {
			if (isCreateMode) {
				const newDoctorId = await onCreateDoctor(createPayload)

				if (newDoctorId) {
					setIsCreateMode(false)
					setSelectedAvatarFile(null)
					onSelectDoctor(newDoctorId)
				}

				return
			}

			if (!selectedDoctorId) {
				return
			}

			const isUpdated = await onUpdateDoctor(selectedDoctorId, payload)

			if (isUpdated) {
				setIsCreateMode(false)
				setSelectedAvatarFile(null)
			}
		} finally {
			setIsSubmitting(false)
		}
	}

	const handleDeleteConfirm = async () => {
		if (!selectedDoctorId || isCreateMode || isSubmitting) {
			return
		}

		setIsSubmitting(true)
		try {
			const isDeleted = await onDeleteDoctor(selectedDoctorId)
			if (isDeleted) {
				setIsCreateMode(doctors.length <= 1)
				setSelectedAvatarFile(null)
				setIsDeleteConfirmOpen(false)
			}
		} finally {
			setIsSubmitting(false)
		}
	}

	return (
		<section className="admin-page__panel" aria-label="Управление врачами">
			<div className="admin-page__doctors-layout">
				<div className="admin-page__doctor-list">
					<button
						type="button"
						className={`admin-page__doctor-card${isCreateMode ? ' admin-page__doctor-card--active' : ''}`}
						onClick={() => setIsCreateMode(true)}
					>
						<strong>+ Создать врача</strong>
					</button>

					{doctors.length === 0 ? (
						<Empty description="Пока нет врачей" />
					) : (
						doctors.map((doctor) => {
							const isActive = doctor.doctor_id === selectedDoctorId && !isCreateMode

							return (
								<button
									key={doctor.doctor_id}
									type="button"
									className={`admin-page__doctor-card${isActive ? ' admin-page__doctor-card--active' : ''}`}
									onClick={() => {
										setIsCreateMode(false)
										onSelectDoctor(doctor.doctor_id)
									}}
								>
									<strong>
										{doctor.last_name} {doctor.first_name}
									</strong>
									<span>{doctor.specialization_name}</span>
								</button>
							)
						})
					)}
				</div>

				<form className="admin-page__doctor-form" onSubmit={handleSubmit}>
					<label className="admin-page__doctor-photo admin-page__doctor-photo--upload">
						<input
							className="admin-page__doctor-photo-input"
							type="file"
							accept="image/*"
							onChange={(evt) => {
								const file = evt.currentTarget.files?.[0] ?? null
								setSelectedAvatarFile(file)
							}}
						/>

						{avatarPreviewUrl ? (
							<img
								className="admin-page__doctor-photo-preview admin-page__doctor-photo-preview--image"
								src={avatarPreviewUrl}
								alt="Фото врача"
							/>
						) : (
							<span className="admin-page__doctor-photo-preview admin-page__doctor-photo-preview--placeholder" aria-hidden="true">
								<svg viewBox="0 0 24 24" fill="none">
									<path d="M4.5 8.5h3l1.2-2h6.6l1.2 2h3A1.8 1.8 0 0 1 21.3 10v8A1.8 1.8 0 0 1 19.5 19.8h-15A1.8 1.8 0 0 1 2.7 18v-8a1.8 1.8 0 0 1 1.8-1.5Z" stroke="currentColor" strokeWidth="1.8" />
									<circle cx="12" cy="13.2" r="3.3" stroke="currentColor" strokeWidth="1.8" />
								</svg>
							</span>
						)}

						<span className="admin-page__doctor-photo-text">
							<b>Фото врача</b>
							<small>(нажмите или перетащите)</small>
						</span>
					</label>

					<div className="admin-page__doctor-form-grid">
						<label className="app-field-wrapper">
							<span>Имя</span>
							<input
								className="app-field-input"
								type="text"
								placeholder="Имя врача"
								value={formValues.first_name}
								onChange={(evt) => handleInputChange('first_name', evt.target.value)}
								required
							/>
						</label>

						<label className="app-field-wrapper">
							<span>Фамилия</span>
							<input
								className="app-field-input"
								type="text"
								placeholder="Фамилия врача"
								value={formValues.last_name}
								onChange={(evt) => handleInputChange('last_name', evt.target.value)}
								required
							/>
						</label>

						<label className="app-field-wrapper">
							<span>Специализация</span>
							<select
								className="app-field-select"
								value={formValues.specialization_id}
								onChange={(evt) => handleInputChange('specialization_id', evt.target.value)}
							>
								{specializations.map((spec) => (
									<option key={spec.id} value={String(spec.id)}>
										{spec.name}
									</option>
								))}
							</select>
						</label>

						<label className="app-field-wrapper">
							<span>Аккаунт пользователя</span>
							<select
								className="app-field-select"
								value={formValues.user_id}
								onChange={(evt) => handleInputChange('user_id', evt.target.value)}
							>
								<option value="">Не привязывать аккаунт</option>
								{users.map((user) => (
									<option key={user.id} value={user.id}>
										{user.login} · {user.roles.join(', ')}
									</option>
								))}
							</select>
						</label>

						{isCreateMode && (
							<>
								<label className="app-field-wrapper">
									<span>Логин</span>
									<input
										className="app-field-input"
										type="text"
										placeholder="Логин"
										value={formValues.login}
										onChange={(evt) => handleInputChange('login', evt.target.value)}
										required={!formValues.user_id}
										disabled={Boolean(formValues.user_id)}
									/>
								</label>

								<label className="app-field-wrapper">
									<span>Пароль</span>
									<input
										className="app-field-input"
										type="password"
										placeholder="Пароль"
										value={formValues.password}
										onChange={(evt) => handleInputChange('password', evt.target.value)}
										required={!formValues.user_id}
										disabled={Boolean(formValues.user_id)}
									/>
								</label>
							</>
						)}
					</div>

					<div className="admin-page__actions admin-page__actions--gap">
						<button type="submit" className="admin-page__button admin-page__button--primary" disabled={isSubmitting}>
							{isSubmitting ? 'Загрузка...' : isCreateMode ? 'Создать врача' : 'Сохранить изменения'}
						</button>
						{!isCreateMode && selectedDoctorId && (
							<button
								type="button"
								className="admin-page__button admin-page__button--danger"
								onClick={() => setIsDeleteConfirmOpen(true)}
								disabled={isSubmitting}
							>
								Удалить врача
							</button>
						)}
					</div>
				</form>
			</div>

			<ConfirmActionModal
				open={isDeleteConfirmOpen}
				onOpenChange={setIsDeleteConfirmOpen}
				title="Удалить врача?"
				description="Вы уверены, что хотите удалить врача? Это действие нельзя отменить."
				confirmText="Удалить врача"
				cancelText="Отмена"
				isLoading={isSubmitting}
				onConfirm={handleDeleteConfirm}
			/>
		</section>
	)
}

export default DoctorsManagement

