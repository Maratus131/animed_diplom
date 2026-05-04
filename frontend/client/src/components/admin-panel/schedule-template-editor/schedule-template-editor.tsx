import { InputNumber, Switch, TimePicker } from 'antd'
import dayjs, { type Dayjs } from 'dayjs'
import { useEffect, useState } from 'react'
import type { DoctorScheduleDto, DoctorScheduleFormData } from '../../../types/schedule'

type ScheduleRow = DoctorScheduleFormData

type ScheduleTemplateEditorProps = {
  schedules: DoctorScheduleDto[]
  onSave: (payload: DoctorScheduleFormData) => Promise<boolean>
}

const WEEK_DAYS = [
  { value: 'MONDAY', label: 'Понедельник' },
  { value: 'TUESDAY', label: 'Вторник' },
  { value: 'WEDNESDAY', label: 'Среда' },
  { value: 'THURSDAY', label: 'Четверг' },
  { value: 'FRIDAY', label: 'Пятница' },
  { value: 'SATURDAY', label: 'Суббота' },
  { value: 'SUNDAY', label: 'Воскресенье' },
]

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

function buildScheduleRows(schedules: DoctorScheduleDto[]): ScheduleRow[] {
  return WEEK_DAYS.map((day) => {
    const schedule = schedules.find((item) => item.day_of_week === day.value)

    return {
      day_of_week: day.value,
      start_time: schedule?.start_time ?? '09:00:00',
      end_time: schedule?.end_time ?? '18:00:00',
      break_start_time: schedule?.break_start_time ?? '13:00:00',
      break_end_time: schedule?.break_end_time ?? '14:00:00',
      slot_duration_minutes: schedule?.slot_duration_minutes ?? 30,
      active: schedule?.active ?? false,
    }
  })
}

function ScheduleTemplateEditor({ schedules, onSave }: ScheduleTemplateEditorProps) {
  const [rows, setRows] = useState<ScheduleRow[]>(() => buildScheduleRows(schedules))
  const [originalRows, setOriginalRows] = useState<ScheduleRow[]>(() => buildScheduleRows(schedules))
  const [savingDay, setSavingDay] = useState<string | null>(null)
  const [editingDay, setEditingDay] = useState<string | null>(null)

  useEffect(() => {
    const data = buildScheduleRows(schedules)
    setRows(data)
    setOriginalRows(data)
  }, [schedules])

  const updateRow = (dayOfWeek: string, patch: Partial<ScheduleRow>) => {
    setRows((currentRows) =>
      currentRows.map((row) => (row.day_of_week === dayOfWeek ? { ...row, ...patch } : row)),
    )
  }

  const cancelEdit = (dayOfWeek: string) => {
    const originalRow = originalRows.find((r) => r.day_of_week === dayOfWeek)
    if (originalRow) {
      setRows((current) =>
        current.map((r) => (r.day_of_week === dayOfWeek ? { ...originalRow } : r)),
      )
    }
    setEditingDay(null)
  }

  return (
    <section className="admin-page__panel" aria-label="Шаблоны расписания">
      <div className="admin-page__panel-head">
        <div>
          <h2 className="admin-page__panel-title">Шаблон расписания</h2>
          <p className="admin-page__panel-text">
            Для каждого дня недели можно сохранить собственные часы работы, обед и длительность слота.
          </p>
        </div>
      </div>

      <div className="admin-page__schedule-grid">
        {rows.map((row) => {
          const dayLabel =
            WEEK_DAYS.find((day) => day.value === row.day_of_week)?.label ?? row.day_of_week

          const isEditing = editingDay === row.day_of_week

          return (
            <div key={row.day_of_week} className="admin-page__schedule-card">
              <div className="admin-page__schedule-card-head">
                <h3>{dayLabel}</h3>
                <Switch
                  disabled={!isEditing}
                  checked={row.active}
                  onChange={(checked) => updateRow(row.day_of_week, { active: checked })}
                />
              </div>

              <div className="admin-page__schedule-fields">
                <label>
                  <span>Начало</span>
                  <TimePicker
                    disabled={!isEditing}
                    value={toDayjsTime(row.start_time)}
                    onChange={(value) =>
                      updateRow(row.day_of_week, {
                        start_time: value ? value.format('HH:mm:ss') : row.start_time,
                      })
                    }
                    format="HH:mm"
                  />
                </label>

                <label>
                  <span>Конец</span>
                  <TimePicker
                    disabled={!isEditing}
                    value={toDayjsTime(row.end_time)}
                    onChange={(value) =>
                      updateRow(row.day_of_week, {
                        end_time: value ? value.format('HH:mm:ss') : row.end_time,
                      })
                    }
                    format="HH:mm"
                  />
                </label>

                <label>
                  <span>Начало обеда</span>
                  <TimePicker
                    disabled={!isEditing}
                    allowClear
                    value={toDayjsTime(row.break_start_time)}
                    onChange={(value) =>
                      updateRow(row.day_of_week, {
                        break_start_time: value ? value.format('HH:mm:ss') : null,
                      })
                    }
                    format="HH:mm"
                  />
                </label>

                <label>
                  <span>Конец обеда</span>
                  <TimePicker
                    disabled={!isEditing}
                    allowClear
                    value={toDayjsTime(row.break_end_time)}
                    onChange={(value) =>
                      updateRow(row.day_of_week, {
                        break_end_time: value ? value.format('HH:mm:ss') : null,
                      })
                    }
                    format="HH:mm"
                  />
                </label>

                <label>
                  <span>Длительность слота, мин</span>
                  <InputNumber
                    min={15}
                    step={15}
                    value={row.slot_duration_minutes}
                    onChange={(value) =>
                      updateRow(row.day_of_week, { slot_duration_minutes: Number(value ?? 30) })
                    }
                    disabled={!isEditing}
                  />
                </label>
              </div>

              <div className="admin-page__actions">
                {!isEditing ? (
                  <button
                    type="button"
                    className="admin-page__button admin-page__button--primary"
                    onClick={() => setEditingDay(row.day_of_week)}
                  >
                    Изменить
                  </button>
                ) : (
                  <div>

                    <button
                      type="button"
                      className="admin-page__button admin-page__button--danger"
                      style={{ marginRight: 8 }}
                      onClick={() => cancelEdit(row.day_of_week)}
                    >
                      Отменить
                    </button>
                    < button
                      type="button"
                      className="admin-page__button admin-page__button--primary"
                      disabled={savingDay === row.day_of_week}
                      onClick={async () => {
                        setSavingDay(row.day_of_week)
                        try {
                          const success = await onSave(row)
                          if (success) {
                            setOriginalRows((current) =>
                              current.map((r) => (r.day_of_week === row.day_of_week ? { ...row } : r)),
                            )
                            setEditingDay(null)
                          }
                        } finally {
                          setSavingDay(null)
                        }
                      }}
                    >
                      {savingDay === row.day_of_week ? 'Сохранение...' : 'Сохранить день'}
                    </button>
                  </div>
                )}
              </div>
            </div>
          )
        })}
      </div>
    </section >
  )
}

export default ScheduleTemplateEditor

