import type { ServiceCatalogDto } from '../../../types/service'
import './services-catalog.css'

type ServicesCatalogProps = {
  services: ServiceCatalogDto[]
  isLoading: boolean
}

function formatPrice(price: number) {
  return `${price.toLocaleString('ru-RU')} ₽`
}

function ServicesCatalog({ services, isLoading }: ServicesCatalogProps) {
  return (
    <section className="services-catalog" aria-label="Каталог услуг">
      <div className="services-catalog__head">
        <h1 className="services-catalog__title">Каталог услуг</h1>
        <p className="services-catalog__subtitle">
          Актуальные услуги клиники с описанием и стоимостью.
        </p>
      </div>

      <div className="services-catalog__table-wrap">
        <table className="services-catalog__table">
          <thead>
            <tr>
              <th scope="col">№</th>
              <th scope="col">Название</th>
              <th scope="col">Цена</th>
              <th scope="col">Описание</th>
            </tr>
          </thead>
          <tbody>
            {isLoading ? (
              <tr>
                <td colSpan={4} className="services-catalog__state">
                  Загрузка услуг...
                </td>
              </tr>
            ) : services.length === 0 ? (
              <tr>
                <td colSpan={4} className="services-catalog__state">
                  Пока нет доступных услуг.
                </td>
              </tr>
            ) : (
              services.map((service, index) => (
                <tr key={service.id}>
                  <td>{index + 1}</td>
                  <td className="services-catalog__name">{service.name}</td>
                  <td className="services-catalog__price">{formatPrice(service.price)}</td>
                  <td className="services-catalog__description">
                    {service.description || 'Описание услуги пока не добавлено.'}
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </section>
  )
}

export default ServicesCatalog

