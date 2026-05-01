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
	getDoctorScheduleOverrides,
	getDoctorSchedules,
	getDoctors,
	getDoctorsLoading,
	getUserData,
} from '../../store/selectors'
import { DoctorScheduleFormData, DoctorScheduleOverrideFormData } from '../../types/schedule'
import { isAdminUser } from '../../utils/routing'
import '../admin-page/admin-page.css'

function AdminAppointmentsPage() {
	const dispatch = useAppDispatch()
	const user = useAppSelector(getUserData)
	const doctors = useAppSelector(getDoctors)
	const isDoctorsLoading = useAppSelector(getDoctorsLoading)
	const doctorSchedules = useAppSelector(getDoctorSchedules)
	const doctorScheduleOverrides = useAppSelector(getDoctorScheduleOverrides)

	const [selectedDoctorId, setSelectedDoctorId] = useState<string | null>(null)
	const [successMessage, setSuccessMessage] = useState<string | null>(null)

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

	const selectedDoctor = useMemo(
		() => doctors.find((doctor) => doctor.doctor_id === selectedDoctorId) ?? null,
		[doctors, selectedDoctorId]
	)

	if (!user || isDoctorsLoading) {
		return <LoadingSpinner />
	}

	if (!isAdminUser(user)) {
		return <Navigate to={AppRoute.Profile} />
	}

	return (
		<AdminShell
			title="Приемы"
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

			<DoctorPicker
				doctors={doctors}
				selectedDoctorId={selectedDoctorId}
				onSelectDoctor={setSelectedDoctorId}
			/>

			{selectedDoctor ? (
				<div className="admin-page__appointments-layout">
					<ScheduleTemplateEditor
						schedules={doctorSchedules}
						onSave={async (payload: DoctorScheduleFormData) => {
							const resultAction = await dispatch(saveDoctorScheduleAction({
								doctorId: selectedDoctor.doctor_id,
								payload,
							}))

							if (saveDoctorScheduleAction.fulfilled.match(resultAction)) {
								setSuccessMessage('Шаблон расписания сохранен.')
								return true
							}

							return false
						}}
					/>

					<ScheduleOverridesManager
						overrides={doctorScheduleOverrides}
						onSave={async (payload: DoctorScheduleOverrideFormData) => {
							const resultAction = await dispatch(saveDoctorScheduleOverrideAction({
								doctorId: selectedDoctor.doctor_id,
								payload,
							}))

							if (saveDoctorScheduleOverrideAction.fulfilled.match(resultAction)) {
								setSuccessMessage('Исключение по дате сохранено.')
								return true
							}

							return false
						}}
						onDelete={async (overrideId: string) => {
							const resultAction = await dispatch(deleteDoctorScheduleOverrideAction({
								doctorId: selectedDoctor.doctor_id,
								overrideId,
							}))

							if (deleteDoctorScheduleOverrideAction.fulfilled.match(resultAction)) {
								setSuccessMessage('Исключение удалено.')
								return true
							}

							return false
						}}
					/>

					<SlotPublicationPanel
						doctorName={`${selectedDoctor.last_name} ${selectedDoctor.first_name}`}
						onPublish={async (payload) => {
							const resultAction = await dispatch(publishDoctorSlotsAction({
								doctorId: selectedDoctor.doctor_id,
								payload,
							}))

							if (publishDoctorSlotsAction.fulfilled.match(resultAction)) {
								setSuccessMessage('Слоты успешно опубликованы.')
								return resultAction.payload.length
							}

							return null
						}}
					/>
				</div>
			) : null}
		</AdminShell>
	)
}

export default AdminAppointmentsPage
