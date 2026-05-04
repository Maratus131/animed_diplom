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
    start_time: '09:00:00',
    end_time: '18:00:00',
    break_start_time: '13:00:00',
    break_end_time: '14:00:00',
    slot_duration_minutes: 30,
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
      start_time: override.start_time,
      end_time: override.end_time,
      break_start_time: override.break_start_time,
      break_end_time: override.break_end_time,
      slot_duration_minutes: override.slot_duration_minutes,
    })
  }

  const isSubmitDisabled =
    !formState.date ||
    (formState.active && (!formState.start_time || !formState.end_time || !formState.slot_duration_minutes))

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
                  start_time: checked ? currentState.start_time ?? '09:00:00' : null,
                  end_time: checked ? currentState.end_time ?? '18:00:00' : null,
                  break_start_time: checked ? currentState.break_start_time ?? '13:00:00' : null,
                  break_end_time: checked ? currentState.break_end_time ?? '14:00:00' : null,
                  slot_duration_minutes: checked ? currentState.slot_duration_minutes ?? 30 : null,
                }))
              }
            />
          </label>

          <div className="admin-page__schedule-fields">
            <label>
              <span>Начало</span>
              <TimePicker
                disabled={!formState.active}
                value={toDayjsTime(formState.start_time)}
                onChange={(value) =>
                  setFormState((currentState) => ({
                    ...currentState,
                    start_time: value ? value.format('HH:mm:ss') : null,
                  }))
                }
                format="HH:mm"
              />
            </label>

            <label>
              <span>Конец</span>
              <TimePicker
                disabled={!formState.active}
                value={toDayjsTime(formState.end_time)}
                onChange={(value) =>
                  setFormState((currentState) => ({
                    ...currentState,
                    end_time: value ? value.format('HH:mm:ss') : null,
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
                value={toDayjsTime(formState.break_start_time)}
                onChange={(value) =>
                  setFormState((currentState) => ({
                    ...currentState,
                    break_start_time: value ? value.format('HH:mm:ss') : null,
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
                value={toDayjsTime(formState.break_end_time)}
                onChange={(value) =>
                  setFormState((currentState) => ({
                    ...currentState,
                    break_end_time: value ? value.format('HH:mm:ss') : null,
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
                value={formState.slot_duration_minutes ?? undefined}
                onChange={(value) =>
                  setFormState((currentState) => ({
                    ...currentState,
                    slot_duration_minutes: Number(value ?? 30),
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
                      ? `${override.start_time?.slice(0, 5)} - ${override.end_time?.slice(0, 5)}`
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

