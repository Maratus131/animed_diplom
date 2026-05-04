import { Alert, DatePicker } from 'antd'
import dayjs from 'dayjs'
import { useState } from 'react'

type SlotPublicationPanelProps = {
  doctorName: string
  onPublish: (payload: { dateFrom: string; dateTo: string }) => Promise<number | null>
}

function SlotPublicationPanel({ doctorName, onPublish }: SlotPublicationPanelProps) {
  const [dateFrom, setDateFrom] = useState(dayjs())
  const [dateTo, setDateTo] = useState(dayjs())
  const [isPublishing, setIsPublishing] = useState(false)
  const [resultCount, setResultCount] = useState<number | null>(null)

  return (
    <section className="admin-page__panel" aria-label="Публикация слотов">
      <div className="admin-page__panel-head">
        <div>
          <h2 className="admin-page__panel-title">Публикация слотов</h2>
          <p className="admin-page__panel-text">
            Слоты будут опубликованы для врача {doctorName} на один день или на выбранный диапазон дат.
          </p>
        </div>
      </div>

      <div className="admin-page__publication-controls">
        <label>
          <span>Дата начала</span>
          <DatePicker
            value={dateFrom}
            onChange={(value) => value && setDateFrom(value)}
            format="DD.MM.YYYY"
            allowClear={false}
          />
        </label>

        <label>
          <span>Дата окончания</span>
          <DatePicker
            value={dateTo}
            onChange={(value) => value && setDateTo(value)}
            format="DD.MM.YYYY"
            allowClear={false}
            disabledDate={(current) => current.isBefore(dateFrom.startOf('day'))}
          />
        </label>

        <button
          type="button"
          className="admin-page__button admin-page__button--primary"
          disabled={isPublishing}
          onClick={async () => {
            setIsPublishing(true)
            try {
              const publishedCount = await onPublish({
                dateFrom: dateFrom.format('YYYY-MM-DD'),
                dateTo: dateTo.format('YYYY-MM-DD'),
              })
              setResultCount(publishedCount)
            } finally {
              setIsPublishing(false)
            }
          }}
        >
          {isPublishing ? 'Публикация...' : 'Опубликовать слоты'}
        </button>
      </div>

      {resultCount !== null && (
        <Alert
          type="success"
          showIcon
          message={`Слоты опубликованы. Всего в ответе получено ${resultCount} слотов.`}
        />
      )}
    </section>
  )
}

export default SlotPublicationPanel

