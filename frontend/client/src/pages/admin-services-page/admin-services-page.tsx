import { Alert } from 'antd'
import { Navigate } from 'react-router-dom'
import { useEffect, useState } from 'react'
import AdminShell from '../../components/admin-panel/admin-shell/admin-shell'
import ServicesManagement from '../../components/admin-panel/services-management/services-management'
import LoadingSpinner from '../../components/loading-spinner/loading-spinner'
import { AppRoute } from '../../const'
import { useAppDispatch, useAppSelector } from '../../hooks'
import {
  createServiceAction,
  fetchDoctorsAction,
  fetchServicesAction,
  updateServiceAction,
} from '../../store/api-actions'
import {
  getDoctors,
  getDoctorsLoading,
  getServices,
  getServicesLoading,
  getUserData,
} from '../../store/selectors'
import { ServiceCatalogFormData } from '../../types/service'
import { isAdminUser } from '../../utils/routing'
import '../admin-page/admin-page.css'

function AdminServicesPage() {
  const dispatch = useAppDispatch()
  const user = useAppSelector(getUserData)
  const doctors = useAppSelector(getDoctors)
  const isDoctorsLoading = useAppSelector(getDoctorsLoading)
  const services = useAppSelector(getServices)
  const isServicesLoading = useAppSelector(getServicesLoading)
  const [successMessage, setSuccessMessage] = useState<string | null>(null)

  useEffect(() => {
    if (!isAdminUser(user)) {
      return
    }

    dispatch(fetchDoctorsAction())
    dispatch(fetchServicesAction())
  }, [dispatch, user])

  if (!user || isDoctorsLoading || isServicesLoading) {
    return <LoadingSpinner />
  }

  if (!isAdminUser(user)) {
    return <Navigate to={AppRoute.Profile} />
  }

  return (
    <AdminShell
      title="Каталог услуг"
      subtitle="Создавайте и редактируйте услуги: описание, стоимость и список врачей, которые проводят прием."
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

      <ServicesManagement
        services={services}
        doctors={doctors}
        onCreateService={async (payload: ServiceCatalogFormData) => {
          const resultAction = await dispatch(createServiceAction(payload))
          if (createServiceAction.fulfilled.match(resultAction)) {
            setSuccessMessage('Услуга успешно создана.')
            return true
          }
          return false
        }}
        onUpdateService={async (serviceId, payload) => {
          const resultAction = await dispatch(updateServiceAction({ serviceId, payload }))
          if (updateServiceAction.fulfilled.match(resultAction)) {
            setSuccessMessage('Услуга успешно обновлена.')
            return true
          }
          return false
        }}
      />
    </AdminShell>
  )
}

export default AdminServicesPage
