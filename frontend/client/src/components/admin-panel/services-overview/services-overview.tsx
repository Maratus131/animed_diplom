function ServicesOverview() {
  return (
    <section className="admin-page__panel" aria-label="Услуги">
      <div className="admin-page__panel-head">
        <div>
          <h2 className="admin-page__panel-title">Услуги</h2>
          <p className="admin-page__panel-text">
            Раздел услуг вынесен на отдельный URL, как базу под следующий шаг. Сейчас в проекте
            нет отдельной backend-модели услуг, поэтому здесь подготовлен самостоятельный
            экран под будущий CRUD, без смешивания с врачами и приемами.
          </p>
        </div>
      </div>

      <div className="admin-page__schedule-grid">
        <article className="admin-page__schedule-card">
          <h3>Каталог услуг</h3>
          <p className="admin-page__panel-text">
            Здесь логично хранить название услуги, длительность, цену и привязку к
            специализациям врачей.
          </p>
        </article>

        <article className="admin-page__schedule-card">
          <h3>Публикация для записи</h3>
          <p className="admin-page__panel-text">
            После появления backend-сущности услуг этот экран можно сразу расширить формой
            создания и редактирования без перестройки маршрутов.
          </p>
        </article>
      </div>
    </section>
  )
}

export default ServicesOverview

