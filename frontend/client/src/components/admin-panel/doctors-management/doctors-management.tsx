import { Empty, Select } from 'antd'
import { type ChangeEvent, type FormEvent, useEffect, useMemo, useState } from 'react'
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
}

function DoctorsManagement({
  doctors,
  selectedDoctorId,
  specializations,
  users,
  onSelectDoctor,
  onCreateDoctor,
  onUpdateDoctor,
}: DoctorsManagementProps) {
  const [isCreateMode, setIsCreateMode] = useState(doctors.length === 0)
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [selectedAvatarFile, setSelectedAvatarFile] = useState<File | null>(null)
  const [avatarPreviewUrl, setAvatarPreviewUrl] = useState<string>("/img/Vector.svg")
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

    setAvatarPreviewUrl("/img/Vector.svg")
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

  const handleAvatarChange = (event: ChangeEvent<HTMLInputElement>) => {
    const nextFile = event.target.files?.[0] ?? null
    setSelectedAvatarFile(nextFile)
  }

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

    const payload: DoctorFormData = {
      first_name: formValues.first_name.trim(),
      last_name: formValues.last_name.trim(),
      specialization_id: Number(formValues.specialization_id),
      user_id: formValues.user_id ? formValues.user_id : null,
      avatar: selectedAvatarFile,
    }

    // Если это создание, добавим login и password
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

        <form
          className="admin-page__doctor-form"
          onSubmit={handleSubmit}
        >
          <label className="admin-page__doctor-photo admin-page__doctor-photo--upload">
            <input
              className="admin-page__doctor-photo-input"
              type="file"
              accept="image/*"
              onChange={handleAvatarChange}
            />

            <img
              className="admin-page__doctor-photo-preview"
              src={avatarPreviewUrl}
              alt="Фото врача"
            />

            <span className="admin-page__doctor-photo-text">
              <b>Фото врача</b>
              <small>(нажмите или перетащите)</small>
            </span>
          </label>

          <div className="admin-page__doctor-form-grid">
            <label className="admin-page__form-field">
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

            <label className="admin-page__form-field">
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

            <label className="admin-page__form-field">
              <span>Специализация</span>
              <Select
                className="app-field-select"
                value={formValues.specialization_id}
                onChange={(value) => handleInputChange('specialization_id', value)}
                options={specializations.map((spec) => ({
                  value: String(spec.id),
                  label: spec.name,
                }))}
              />
            </label>

            <label className="admin-page__form-field">
              <span>Аккаунт пользователя</span>
              <Select
                className="app-field-select"
                value={formValues.user_id}
                onChange={(value) => handleInputChange('user_id', value)}
                options={[
                  { value: '', label: 'Не привязывать аккаунт' },
                  ...users.map((user) => ({
                    value: user.id,
                    label: `${user.login} · ${user.roles.join(', ')}`,
                  })),
                ]}
              />
            </label>

            {isCreateMode && (
              <>
                <label className="admin-page__form-field">
                  <span>Login</span>
                  <input
                    className="app-field-input"
                    type="text"
                    placeholder="Login"
                    value={formValues.login}
                    onChange={(evt) => handleInputChange('login', evt.target.value)}
                    required={!formValues.user_id}
                    disabled={Boolean(formValues.user_id)}
                  />
                </label>

                <label className="admin-page__form-field">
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

          <div className="admin-page__actions">
            <button type="submit" className="admin-page__button admin-page__button--primary" disabled={isSubmitting}>
              {isSubmitting ? 'Загрузка...' : isCreateMode ? 'Создать врача' : 'Сохранить изменения'}
            </button>
          </div>
        </form>
      </div>
    </section>
  )
}

export default DoctorsManagement
