import { FormEvent, useEffect, useMemo, useState } from 'react'
import { DoctorDto } from '../../../types/doctor'
import { ServiceCatalogDto, ServiceCatalogFormData } from '../../../types/service'
import './services-management.css'
import { Select } from 'antd'

const { Option } = Select;

type ServicesManagementProps = {
  services: ServiceCatalogDto[]
  doctors: DoctorDto[]
  onCreateService: (payload: ServiceCatalogFormData) => Promise<boolean>
  onUpdateService: (serviceId: number, payload: ServiceCatalogFormData) => Promise<boolean>
}

function getInitialFormValues(): ServiceCatalogFormData {
  return {
    name: '',
    description: '',
    price: 0,
    duration_minutes: 30,
    doctor_ids: [],
  }
}

function ServicesManagement({
  services,
  doctors,
  onCreateService,
  onUpdateService,
}: ServicesManagementProps) {
  const [selectedServiceId, setSelectedServiceId] = useState<number | null>(services[0]?.id ?? null)
  const [isCreateMode, setIsCreateMode] = useState(services.length === 0)
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [formValues, setFormValues] = useState<ServiceCatalogFormData>(getInitialFormValues())

  const selectedService = useMemo(
    () => services.find((service) => service.id === selectedServiceId) ?? null,
    [selectedServiceId, services]
  )

  useEffect(() => {
    if (!isCreateMode && !selectedServiceId && services.length > 0) {
      setSelectedServiceId(services[0].id)
    }
  }, [isCreateMode, selectedServiceId, services])

  useEffect(() => {
    if (isCreateMode) {
      setFormValues(getInitialFormValues())
      return
    }

    if (selectedService) {
      setFormValues({
        name: selectedService.name,
        description: selectedService.description ?? '',
        price: selectedService.price,
        duration_minutes: selectedService.duration_minutes,
        doctor_ids: selectedService.doctor_ids,
      })
    }
  }, [isCreateMode, selectedService])

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()

    if (!formValues.name.trim()) {
      alert('Введите название услуги')
      return
    }

    if (!Number.isFinite(formValues.price) || formValues.price < 0) {
      alert('Введите корректную стоимость услуги')
      return
    }

    if (formValues.doctor_ids.length === 0) {
      alert('Выберите хотя бы одного врача для услуги')
      return
    }

    if (!Number.isFinite(formValues.duration_minutes) || formValues.duration_minutes < 5) {
      alert('Введите корректную длительность услуги (минимум 5 минут)')
      return
    }

    setIsSubmitting(true)
    try {
      const payload: ServiceCatalogFormData = {
        name: formValues.name.trim(),
        description: formValues.description.trim(),
        price: Number(formValues.price),
        duration_minutes: Number(formValues.duration_minutes),
        doctor_ids: formValues.doctor_ids,
      }

      if (isCreateMode) {
        const isCreated = await onCreateService(payload)
        if (isCreated) {
          setIsCreateMode(false)
          setSelectedServiceId(null)
        }
        return
      }

      if (!selectedServiceId) {
        return
      }

      await onUpdateService(selectedServiceId, payload)
    } finally {
      setIsSubmitting(false)
    }
  }

  const handleCancel = () => {
    if (isCreateMode) {
      setFormValues(getInitialFormValues())
      return
    }

    if (selectedService) {
      setFormValues({
        name: selectedService.name,
        description: selectedService.description ?? '',
        price: selectedService.price,
        duration_minutes: selectedService.duration_minutes,
        doctor_ids: selectedService.doctor_ids,
      })
    }
  }

  return (
    <section className="admin-page__panel" aria-label="Управление услугами">
      <div className="services-management">
        <div className="services-management__list">
          <div className="services-management__list-head">
            <h2>Каталог услуг</h2>
            <p>Выберите карточку слева или создайте новую услугу для каталога клиники.</p>
          </div>

          <button
            type="button"
            className={`services-management__create${isCreateMode ? ' services-management__create--active' : ''}`}
            onClick={() => {
              setIsCreateMode(true)
              setSelectedServiceId(null)
            }}
          >
            + Создать услугу
          </button>

          <div className="services-management__cards">
            {services.map((service) => {
              const isActive = !isCreateMode && service.id === selectedServiceId
              return (
                <button
                  key={service.id}
                  type="button"
                  className={`services-management__card${isActive ? ' services-management__card--active' : ''}`}
                  onClick={() => {
                    setIsCreateMode(false)
                    setSelectedServiceId(service.id)
                  }}
                >
                  <div className="services-management__card-top">
                    <strong>{service.name}</strong>
                    <span>{service.price} ₽</span>
                  </div>
                  <p>{service.description || 'Описание пока не добавлено.'}</p>
                  <p style={{ fontSize: '0.85em', color: '#999', marginTop: '0.5em' }}>Время: {service.duration_minutes} мин</p>
                </button>
              )
            })}
          </div>
        </div>

        <form className="services-management__form" onSubmit={handleSubmit}>
          <div className="services-management__form-head">
            <h3>{isCreateMode ? 'Новая услуга' : 'Редактирование услуги'}</h3>
            <p>Укажите название, описание, стоимость и врача, который выполняет услугу.</p>
          </div>

          <label className="app-field-wrapper">
            <span>Название</span>
            <input
              className="app-field-input"
              type="text"
              value={formValues.name}
              onChange={(event) => setFormValues((prev) => ({ ...prev, name: event.target.value }))}
              placeholder="Например, Первичный осмотр"
              required
            />
          </label>

          <label className="app-field-wrapper">
            <span>Описание</span>
            <textarea
              className="app-field-textarea"
              rows={5}
              value={formValues.description}
              onChange={(event) => setFormValues((prev) => ({ ...prev, description: event.target.value }))}
              placeholder="Кратко опишите, что входит в услугу"
            />
          </label>

          <label className="app-field-wrapper">
            <span>Стоимость</span>
            <input
              className="app-field-input"
              type="number"
              min="0"
              step="0.01"
              value={formValues.price}
              onChange={(event) => {
                const value = Number(event.target.value)
                setFormValues((prev) => ({ ...prev, price: Number.isNaN(value) ? 0 : value }))
              }}
              required
            />
          </label>

          <label className="app-field-wrapper">
            <span>Длительность (минуты)</span>
            <input
              className="app-field-input"
              type="number"
              min="5"
              step="5"
              value={formValues.duration_minutes}
              onChange={(event) => {
                const value = Number(event.target.value)
                setFormValues((prev) => ({ ...prev, duration_minutes: Number.isNaN(value) ? 30 : value }))
              }}
              required
            />
          </label>

          <label className="app-field-wrapper">
            <span>Выбор врача</span>
            <Select
              mode="multiple" // ключевая штука
              placeholder="Выберите врачей"
              value={formValues.doctor_ids}
              onChange={(values) => {
                setFormValues((prev) => ({
                  ...prev,
                  doctor_ids: values,
                }));
              }}
              style={{ width: "100%" }}
              optionFilterProp="children" // поиск по тексту
              showSearch
            >
              {doctors.map((doctor) => (
                <Option key={doctor.doctor_id} value={doctor.doctor_id}>
                  {doctor.last_name} {doctor.first_name} • {doctor.specialization_name}
                </Option>
              ))}
            </Select>
          </label>

          <div className="services-management__actions">
            <button
              type="button"
              className="admin-page__button admin-page__button--ghost"
              onClick={handleCancel}
              disabled={isSubmitting}
            >
              Отменить
            </button>
            <button
              type="submit"
              className="admin-page__button admin-page__button--primary"
              disabled={isSubmitting}
            >
              {isSubmitting ? 'Сохранение...' : 'Сохранить'}
            </button>
          </div>
        </form>
      </div>
    </section>
  )
}

export default ServicesManagement

