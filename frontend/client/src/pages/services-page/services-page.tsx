import { useEffect } from 'react'
import AppFooter from '../../components/app-footer/app-footer'
import AppHeader from '../../components/app-header/app-header'
import ServicesCatalog from '../../components/services-page/services-catalog/services-catalog'
import { useAppDispatch, useAppSelector } from '../../hooks'
import { fetchServicesAction } from '../../store/api-actions'
import { getServices, getServicesLoading } from '../../store/selectors'
import './services-page.css'

function ServicesPage() {
  const dispatch = useAppDispatch()
  const services = useAppSelector(getServices)
  const isServicesLoading = useAppSelector(getServicesLoading)

  useEffect(() => {
    dispatch(fetchServicesAction())
  }, [dispatch])

  return (
    <div className="page services-page">
      <div className="page__container services-page__container">
        <AppHeader />

        <main className="services-page__main">
          <ServicesCatalog services={services} isLoading={isServicesLoading} />
        </main>

        <AppFooter />
      </div>
    </div>
  )
}

export default ServicesPage
