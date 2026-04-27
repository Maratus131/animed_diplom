import { FormEvent, useEffect, useMemo, useState } from 'react'
import { DoctorDto } from '../../../types/doctor'
import { ServiceCatalogDto, ServiceCatalogFormData } from '../../../types/service'
import './services-management.css'

type ServicesManagementProps = {
	services: ServiceCatalogDto[]
	doctors: DoctorDto[]
	onCreateService: (payload: ServiceCatalogFormData) => Promise<boolean>
	onUpdateService: (serviceId: number, payload: ServiceCatalogFormData) => Promise<boolean>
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
	const [formValues, setFormValues] = useState<ServiceCatalogFormData>({
		name: '',
		description: '',
		price: 0,
		doctor_ids: [],
	})

	const selectedService = useMemo(
		() => services.find((service) => service.id === selectedServiceId) ?? null,
		[selectedServiceId, services],
	)

	useEffect(() => {
		if (!isCreateMode && !selectedServiceId && services.length > 0) {
			setSelectedServiceId(services[0].id)
		}
	}, [isCreateMode, selectedServiceId, services])

	useEffect(() => {
		if (isCreateMode) {
			setFormValues({
				name: '',
				description: '',
				price: 0,
				doctor_ids: [],
			})
			return
		}

		if (selectedService) {
			setFormValues({
				name: selectedService.name,
				description: selectedService.description ?? '',
				price: selectedService.price,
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

		setIsSubmitting(true)
		try {
			const payload: ServiceCatalogFormData = {
				name: formValues.name.trim(),
				description: formValues.description.trim(),
				price: Number(formValues.price),
				doctor_ids: formValues.doctor_ids,
			}

			if (isCreateMode) {
				const isCreated = await onCreateService(payload)
				if (isCreated) {
					setIsCreateMode(false)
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

	return (
		<section className="admin-page__panel" aria-label="Управление услугами">
			<div className="services-management">
				<div className="services-management__list">
					<button
						type="button"
						className={`services-management__card${isCreateMode ? ' services-management__card--active' : ''}`}
						onClick={() => setIsCreateMode(true)}
					>
						<strong>+ Создать услугу</strong>
					</button>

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
								<strong>{service.name}</strong>
								<span>{service.price} ₽</span>
							</button>
						)
					})}
				</div>

				<form className="services-management__form" onSubmit={handleSubmit}>
					<label className="services-management__field">
						<span>Название услуги</span>
						<input
							className="app-field-input"
							type="text"
							value={formValues.name}
							onChange={(event) => setFormValues((prev) => ({ ...prev, name: event.target.value }))}
							placeholder="Например, Первичный осмотр"
							required
						/>
					</label>

					<label className="services-management__field">
						<span>Описание услуги</span>
						<textarea
							className="app-field-textarea"
							rows={5}
							value={formValues.description}
							onChange={(event) => setFormValues((prev) => ({ ...prev, description: event.target.value }))}
							placeholder="Кратко опишите, что входит в услугу"
						/>
					</label>

					<label className="services-management__field">
						<span>Стоимость (₽)</span>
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

					<label className="services-management__field">
						<span>Врачи, оказывающие услугу</span>
						<select
							className="app-field-select app-field-select--multiple"
							multiple
							value={formValues.doctor_ids}
							onChange={(event) => {
								const values = Array.from(event.target.selectedOptions).map((option) => option.value)
								setFormValues((prev) => ({ ...prev, doctor_ids: values }))
							}}
						>
							{doctors.map((doctor) => (
								<option key={doctor.doctor_id} value={doctor.doctor_id}>
									{doctor.last_name} {doctor.first_name} • {doctor.specialization_name}
								</option>
							))}
						</select>
					</label>

					<div className="services-management__actions">
						<button
							type="submit"
							className="admin-page__button admin-page__button--primary"
							disabled={isSubmitting}
						>
							{isSubmitting ? 'Сохранение...' : isCreateMode ? 'Создать услугу' : 'Сохранить изменения'}
						</button>
					</div>
				</form>
			</div>
		</section>
	)
}

export default ServicesManagement
