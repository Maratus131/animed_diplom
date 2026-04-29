import { DatePicker, Empty, InputNumber, Switch, TimePicker } from 'antd'
import dayjs, { type Dayjs } from 'dayjs'
import { useEffect, useState } from 'react'
import type {
  DoctorScheduleOverrideDto,
  DoctorScheduleOverrideFormData,
} from '../../../types/schedule'
import { formatDateLong } from '../../../utils/date'

type ScheduleOverridesManagerProps = {
  overrides: DoctorScheduleOverrideDto[]
  onSave: (payload: DoctorScheduleOverrideFormData) => Promise<boolean>
  onDelete: (overrideId: string) => Promise<boolean>
}

function normalizeTime(time: string | null | undefined): string | null {
  if (!time) {
    return null
  }

  return time.length === 5 ? `${time}:00` : time
}

function toDayjsTime(time: string | null | undefined): Dayjs | null {
  const normalizedTime = normalizeTime(time)
  return normalizedTime ? dayjs(`2000-01-01T${normalizedTime}`) : null
}

function createDefaultOverride(): DoctorScheduleOverrideFormData {
  return {
    date: dayjs().format('YYYY-MM-DD'),
    active: true,
    startTime: '09:00:00',
    endTime: '18:00:00',
    breakStartTime: '13:00:00',
    breakEndTime: '14:00:00',
    slotDurationMinutes: 30,
  }
}

function ScheduleOverridesManager({ overrides, onSave, onDelete }: ScheduleOverridesManagerProps) {
  const [formState, setFormState] = useState<DoctorScheduleOverrideFormData>(createDefaultOverride())
  const [editingOverrideId, setEditingOverrideId] = useState<string | null>(null)
  const [isSaving, setIsSaving] = useState(false)
  const [deletingOverrideId, setDeletingOverrideId] = useState<string | null>(null)

  useEffect(() => {
    if (!editingOverrideId) {
      return
    }

    const activeOverride = overrides.find((override) => override.id === editingOverrideId)
    if (!activeOverride) {
      setEditingOverrideId(null)
      setFormState(createDefaultOverride())
    }
  }, [editingOverrideId, overrides])

  const resetForm = () => {
    setEditingOverrideId(null)
    setFormState(createDefaultOverride())
  }

  const handleEdit = (override: DoctorScheduleOverrideDto) => {
    setEditingOverrideId(override.id)
    setFormState({
      date: override.date,
      active: override.active,
      startTime: override.startTime,
      endTime: override.endTime,
      breakStartTime: override.breakStartTime,
      breakEndTime: override.breakEndTime,
      slotDurationMinutes: override.slotDurationMinutes,
    })
  }

  const isSubmitDisabled =
    !formState.date ||
    (formState.active && (!formState.startTime || !formState.endTime || !formState.slotDurationMinutes))

  return (
    <section className="admin-page__panel" aria-label="Исключения по датам">
      <div className="admin-page__panel-head">
        <div>
          <h2 className="admin-page__panel-title">Исключения по датам</h2>
          <p className="admin-page__panel-text">
            Используйте исключения для праздничных дней или нестандартного расписания на конкретную дату.
          </p>
        </div>
        <button
          type="button"
          className="admin-page__button admin-page__button--ghost"
          onClick={resetForm}
        >
          Новое исключение
        </button>
      </div>

      <div className="admin-page__overrides-layout">
        <div className="admin-page__override-form">
          <label>
            <span>Дата</span>
            <DatePicker
              value={formState.date ? dayjs(formState.date) : null}
              onChange={(_, dateString) =>
                setFormState((currentState) => ({
                  ...currentState,
                  date: Array.isArray(dateString) ? dateString[0] : dateString,
                }))
              }
              format="DD.MM.YYYY"
              allowClear={false}
            />
          </label>

          <label className="admin-page__toggle-field">
            <span>Рабочий день</span>
            <Switch
              checked={formState.active}
              onChange={(checked) =>
                setFormState((currentState) => ({
                  ...currentState,
                  active: checked,
                  startTime: checked ? currentState.startTime ?? '09:00:00' : null,
                  endTime: checked ? currentState.endTime ?? '18:00:00' : null,
                  breakStartTime: checked ? currentState.breakStartTime ?? '13:00:00' : null,
                  breakEndTime: checked ? currentState.breakEndTime ?? '14:00:00' : null,
                  slotDurationMinutes: checked ? currentState.slotDurationMinutes ?? 30 : null,
                }))
              }
            />
          </label>

          <div className="admin-page__schedule-fields">
            <label>
              <span>Начало</span>
              <TimePicker
                disabled={!formState.active}
                value={toDayjsTime(formState.startTime)}
                onChange={(value) =>
                  setFormState((currentState) => ({
                    ...currentState,
                    startTime: value ? value.format('HH:mm:ss') : null,
                  }))
                }
                format="HH:mm"
              />
            </label>

            <label>
              <span>Конец</span>
              <TimePicker
                disabled={!formState.active}
                value={toDayjsTime(formState.endTime)}
                onChange={(value) =>
                  setFormState((currentState) => ({
                    ...currentState,
                    endTime: value ? value.format('HH:mm:ss') : null,
                  }))
                }
                format="HH:mm"
              />
            </label>

            <label>
              <span>Начало обеда</span>
              <TimePicker
                allowClear
                disabled={!formState.active}
                value={toDayjsTime(formState.breakStartTime)}
                onChange={(value) =>
                  setFormState((currentState) => ({
                    ...currentState,
                    breakStartTime: value ? value.format('HH:mm:ss') : null,
                  }))
                }
                format="HH:mm"
              />
            </label>

            <label>
              <span>Конец обеда</span>
              <TimePicker
                allowClear
                disabled={!formState.active}
                value={toDayjsTime(formState.breakEndTime)}
                onChange={(value) =>
                  setFormState((currentState) => ({
                    ...currentState,
                    breakEndTime: value ? value.format('HH:mm:ss') : null,
                  }))
                }
                format="HH:mm"
              />
            </label>

            <label>
              <span>Длительность слота, мин</span>
              <InputNumber
                disabled={!formState.active}
                min={5}
                step={5}
                value={formState.slotDurationMinutes ?? undefined}
                onChange={(value) =>
                  setFormState((currentState) => ({
                    ...currentState,
                    slotDurationMinutes: Number(value ?? 30),
                  }))
                }
              />
            </label>
          </div>

          <div className="admin-page__actions">
            <button
              type="button"
              className="admin-page__button admin-page__button--primary"
              disabled={isSubmitDisabled || isSaving}
              onClick={async () => {
                setIsSaving(true)
                try {
                  const isSaved = await onSave(formState)
                  if (isSaved) {
                    resetForm()
                  }
                } finally {
                  setIsSaving(false)
                }
              }}
            >
              {isSaving ? 'Сохранение...' : editingOverrideId ? 'Сохранить исключение' : 'Добавить исключение'}
            </button>
          </div>
        </div>

        <div className="admin-page__override-list">
          {overrides.length === 0 ? (
            <Empty description="Пока нет исключений" />
          ) : (
            overrides.map((override) => (
              <div key={override.id} className="admin-page__override-card">
                <div>
                  <strong>{formatDateLong(override.date)}</strong>
                  <p>
                    {override.active
                      ? `${override.startTime?.slice(0, 5)} - ${override.endTime?.slice(0, 5)}`
                      : 'Нерабочий день'}
                  </p>
                </div>

                <div className="admin-page__override-actions">
                  <button
                    type="button"
                    className="admin-page__button admin-page__button--ghost"
                    onClick={() => handleEdit(override)}
                  >
                    Изменить
                  </button>
                  <button
                    type="button"
                    className="admin-page__button admin-page__button--danger"
                    disabled={deletingOverrideId === override.id}
                    onClick={async () => {
                      setDeletingOverrideId(override.id)
                      try {
                        const isDeleted = await onDelete(override.id)
                        if (isDeleted && editingOverrideId === override.id) {
                          resetForm()
                        }
                      } finally {
                        setDeletingOverrideId(null)
                      }
                    }}
                  >
                    {deletingOverrideId === override.id ? 'Удаление...' : 'Удалить'}
                  </button>
                </div>
              </div>
            ))
          )}
        </div>
      </div>
    </section>
  )
}

export default ScheduleOverridesManager
