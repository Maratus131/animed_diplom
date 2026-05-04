import { Alert } from 'antd'
import { Navigate } from 'react-router-dom'
import { useEffect, useMemo, useState } from 'react'
import AdminShell from '../../components/admin-panel/admin-shell/admin-shell'
import DoctorPicker from '../../components/admin-panel/doctor-picker/doctor-picker'
import ScheduleOverridesManager from '../../components/admin-panel/schedule-overrides-manager/schedule-overrides-manager'
import ScheduleTemplateEditor from '../../components/admin-panel/schedule-template-editor/schedule-template-editor'
import SlotPublicationPanel from '../../components/admin-panel/slot-publication-panel/slot-publication-panel'
import LoadingSpinner from '../../components/loading-spinner/loading-spinner'
import { AppRoute } from '../../const'
import { useAppDispatch, useAppSelector } from '../../hooks'
import {
	deleteDoctorScheduleOverrideAction,
	fetchDoctorScheduleOverridesAction,
	fetchDoctorSchedulesAction,
	fetchDoctorsAction,
	publishDoctorSlotsAction,
	saveDoctorScheduleAction,
	saveDoctorScheduleOverrideAction,
} from '../../store/api-actions'
import {
	getDoctors,
	getDoctorsLoading,
	getDoctorScheduleOverrides,
	getDoctorScheduleOverridesLoading,
	getDoctorSchedules,
	getDoctorSchedulesLoading,
	getUserData,
} from '../../store/selectors'
import { DoctorScheduleFormData, DoctorScheduleOverrideFormData } from '../../types/schedule'
import { isAdminUser } from '../../utils/routing'
import '../admin-page/admin-page.css'
import './admin-appointments-page.css'

function AdminAppointmentsPage() {
	const dispatch = useAppDispatch()
	const user = useAppSelector(getUserData)
	const doctors = useAppSelector(getDoctors)
	const isDoctorsLoading = useAppSelector(getDoctorsLoading)
	const schedules = useAppSelector(getDoctorSchedules)
	const isSchedulesLoading = useAppSelector(getDoctorSchedulesLoading)
	const overrides = useAppSelector(getDoctorScheduleOverrides)
	const isOverridesLoading = useAppSelector(getDoctorScheduleOverridesLoading)

	const [selectedDoctorId, setSelectedDoctorId] = useState<string | null>(null)
	const selectedDoctor = useMemo(
		() => doctors.find((doctor) => doctor.doctor_id === selectedDoctorId) ?? null,
		[doctors, selectedDoctorId],
	)

	const [successMessage, setSuccessMessage] = useState<string | null>(null)
	const [errorMessage, setErrorMessage] = useState<string | null>(null)

	useEffect(() => {
		if (!isAdminUser(user)) {
			return
		}

		dispatch(fetchDoctorsAction())
	}, [dispatch, user])

	useEffect(() => {
		if (!selectedDoctorId && doctors.length > 0) {
			setSelectedDoctorId(doctors[0].doctor_id)
		}
	}, [doctors, selectedDoctorId])

	useEffect(() => {
		if (!selectedDoctorId) {
			return
		}

		dispatch(fetchDoctorSchedulesAction(selectedDoctorId))
		dispatch(fetchDoctorScheduleOverridesAction(selectedDoctorId))
	}, [dispatch, selectedDoctorId])

	if (!user) {
		return <LoadingSpinner />
	}

	if (!isAdminUser(user)) {
		return <Navigate to={AppRoute.Profile} />
	}

	return (
		<div className="admin-appointments-page">
			<AdminShell
				title="Приёмы"
				subtitle="Здесь настраивается расписание врача и публикуются слоты, которые потом видят клиенты при записи."
			>
				{successMessage && (
					<Alert
						type="success"
						showIcon
						message={successMessage}
						closable
						onClose={() => setSuccessMessage(null)}
					/>
				)}

				{errorMessage && (
					<Alert
						type="error"
						showIcon
						message={errorMessage}
						closable
						onClose={() => setErrorMessage(null)}
					/>
				)}

				{isDoctorsLoading ? (
					<LoadingSpinner />
				) : (
					<DoctorPicker
						doctors={doctors}
						selectedDoctorId={selectedDoctorId}
						onSelectDoctor={(doctorId) => {
							setSelectedDoctorId(doctorId)
							setSuccessMessage(null)
							setErrorMessage(null)
						}}
					/>
				)}

				{selectedDoctorId && (isSchedulesLoading || isOverridesLoading) ? (
					<LoadingSpinner />
				) : null}

				{selectedDoctorId && !isSchedulesLoading && (
					<ScheduleTemplateEditor
						schedules={schedules}
						onSave={async (payload: DoctorScheduleFormData) => {
							setErrorMessage(null)
							const resultAction = await dispatch(saveDoctorScheduleAction({
								doctorId: selectedDoctorId,
								payload,
							}))

							if (saveDoctorScheduleAction.fulfilled.match(resultAction)) {
								setSuccessMessage('День расписания сохранён.')
								return true
							}

							setErrorMessage(resultAction.payload ?? 'Не удалось сохранить расписание.')
							return false
						}}
					/>
				)}

				{selectedDoctorId && !isOverridesLoading && (
					<ScheduleOverridesManager
						overrides={overrides}
						onSave={async (payload: DoctorScheduleOverrideFormData) => {
							setErrorMessage(null)
							const resultAction = await dispatch(saveDoctorScheduleOverrideAction({
								doctorId: selectedDoctorId,
								payload,
							}))

							if (saveDoctorScheduleOverrideAction.fulfilled.match(resultAction)) {
								setSuccessMessage('Исключение сохранено.')
								return true
							}

							setErrorMessage(resultAction.payload ?? 'Не удалось сохранить исключение.')
							return false
						}}
						onDelete={async (overrideId) => {
							setErrorMessage(null)
							const resultAction = await dispatch(deleteDoctorScheduleOverrideAction({
								doctorId: selectedDoctorId,
								overrideId,
							}))

							if (deleteDoctorScheduleOverrideAction.fulfilled.match(resultAction)) {
								setSuccessMessage('Исключение удалено.')
								return true
							}

							setErrorMessage(resultAction.payload ?? 'Не удалось удалить исключение.')
							return false
						}}
					/>
				)}

				{selectedDoctorId && (
					<SlotPublicationPanel
						doctorName={selectedDoctor ? `${selectedDoctor.last_name} ${selectedDoctor.first_name}` : 'врача'}
						onPublish={async (payload) => {
							setErrorMessage(null)
							const resultAction = await dispatch(publishDoctorSlotsAction({
								doctorId: selectedDoctorId,
								payload,
							}))

							if (publishDoctorSlotsAction.fulfilled.match(resultAction)) {
								const count = resultAction.payload.length
								setSuccessMessage(`Слоты опубликованы: ${count}.`)
								return count
							}

							setErrorMessage(resultAction.payload ?? 'Не удалось опубликовать слоты.')
							return null
						}}
					/>
				)}
			</AdminShell>
		</div>
	)
}

export default AdminAppointmentsPage

