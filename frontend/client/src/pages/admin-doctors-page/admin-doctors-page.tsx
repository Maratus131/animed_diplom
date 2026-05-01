import { Alert } from 'antd'
import { Navigate } from 'react-router-dom'
import { useEffect, useMemo, useState } from 'react'
import AdminShell from '../../components/admin-panel/admin-shell/admin-shell'
import DoctorsManagement from '../../components/admin-panel/doctors-management/doctors-management'
import LoadingSpinner from '../../components/loading-spinner/loading-spinner'
import { AppRoute } from '../../const'
import { useAppDispatch, useAppSelector } from '../../hooks'
import {
	createDoctorAction,
	deleteDoctorAction,
	fetchDoctorsAction,
	fetchSpecializationsAction,
	fetchUsersAction,
	updateDoctorDataAction,
} from '../../store/api-actions'
import {
	getAdminUsers,
	getAdminUsersLoading,
	getDoctors,
	getDoctorsLoading,
	getSpecializations,
	getSpecializationsLoading,
	getUserData,
} from '../../store/selectors'
import { DoctorFormData } from '../../types/doctor'
import { isAdminUser } from '../../utils/routing'
import '../admin-page/admin-page.css'

function AdminDoctorsPage() {
	const dispatch = useAppDispatch()
	const user = useAppSelector(getUserData)
	const doctors = useAppSelector(getDoctors)
	const isDoctorsLoading = useAppSelector(getDoctorsLoading)
	const adminUsers = useAppSelector(getAdminUsers)
	const isAdminUsersLoading = useAppSelector(getAdminUsersLoading)
	const specializations = useAppSelector(getSpecializations)
	const isSpecializationsLoading = useAppSelector(getSpecializationsLoading)

	const [selectedDoctorId, setSelectedDoctorId] = useState<string | null>(null)
	const [successMessage, setSuccessMessage] = useState<string | null>(null)

	useEffect(() => {
		if (!isAdminUser(user)) {
			return
		}

		dispatch(fetchDoctorsAction())
		dispatch(fetchUsersAction())
		dispatch(fetchSpecializationsAction())
	}, [dispatch, user])

	useEffect(() => {
		if (!selectedDoctorId && doctors.length > 0) {
			setSelectedDoctorId(doctors[0].doctor_id)
		}
	}, [doctors, selectedDoctorId])

	const selectedDoctor = useMemo(
		() => doctors.find((doctor) => doctor.doctor_id === selectedDoctorId) ?? null,
		[doctors, selectedDoctorId]
	)

	if (!user || isDoctorsLoading || isAdminUsersLoading || isSpecializationsLoading) {
		return <LoadingSpinner />
	}

	if (!isAdminUser(user)) {
		return <Navigate to={AppRoute.Profile} />
	}

	return (
		<AdminShell title="Врачи">
			{successMessage && (
				<Alert
					type="success"
					showIcon
					message={successMessage}
					closable
					onClose={() => setSuccessMessage(null)}
				/>
			)}

			<DoctorsManagement
				doctors={doctors}
				selectedDoctorId={selectedDoctor?.doctor_id ?? selectedDoctorId}
				specializations={specializations}
				users={adminUsers}
				onSelectDoctor={setSelectedDoctorId}
				onCreateDoctor={async (payload: DoctorFormData) => {
					const resultAction = await dispatch(createDoctorAction(payload))
					if (createDoctorAction.fulfilled.match(resultAction)) {
						setSuccessMessage('Врач успешно создан.')
						return resultAction.payload.doctor_id
					}

					return null
				}}
				onUpdateDoctor={async (doctorId, payload) => {
					const resultAction = await dispatch(updateDoctorDataAction({ doctorId, payload }))
					if (updateDoctorDataAction.fulfilled.match(resultAction)) {
						setSuccessMessage('Данные врача обновлены.')
						return true
					}

					return false
				}}
				onDeleteDoctor={async (doctorId) => {
					const resultAction = await dispatch(deleteDoctorAction({ doctorId }))
					if (deleteDoctorAction.fulfilled.match(resultAction)) {
						setSuccessMessage('Врач удален.')
						setSelectedDoctorId(null)
						return true
					}

					return false
				}}
			/>
		</AdminShell>
	)
}

export default AdminDoctorsPage
