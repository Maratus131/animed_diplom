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
    const schedule = schedules.find((item) => item.dayOfWeek === day.value)

    return {
      dayOfWeek: day.value,
      startTime: schedule?.startTime ?? '09:00:00',
      endTime: schedule?.endTime ?? '18:00:00',
      breakStartTime: schedule?.breakStartTime ?? '13:00:00',
      breakEndTime: schedule?.breakEndTime ?? '14:00:00',
      slotDurationMinutes: schedule?.slotDurationMinutes ?? 30,
      active: schedule?.active ?? false,
    }
  })
}

function ScheduleTemplateEditor({ schedules, onSave }: ScheduleTemplateEditorProps) {
  const [rows, setRows] = useState<ScheduleRow[]>(() => buildScheduleRows(schedules))
  const [savingDay, setSavingDay] = useState<string | null>(null)

  useEffect(() => {
    setRows(buildScheduleRows(schedules))
  }, [schedules])

  const updateRow = (dayOfWeek: string, patch: Partial<ScheduleRow>) => {
    setRows((currentRows) =>
      currentRows.map((row) => (row.dayOfWeek === dayOfWeek ? { ...row, ...patch } : row)),
    )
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
            WEEK_DAYS.find((day) => day.value === row.dayOfWeek)?.label ?? row.dayOfWeek

          return (
            <div key={row.dayOfWeek} className="admin-page__schedule-card">
              <div className="admin-page__schedule-card-head">
                <h3>{dayLabel}</h3>
                <Switch
                  checked={row.active}
                  onChange={(checked) => updateRow(row.dayOfWeek, { active: checked })}
                />
              </div>

              <div className="admin-page__schedule-fields">
                <label>
                  <span>Начало</span>
                  <TimePicker
                    value={toDayjsTime(row.startTime)}
                    onChange={(value) =>
                      updateRow(row.dayOfWeek, {
                        startTime: value ? value.format('HH:mm:ss') : row.startTime,
                      })
                    }
                    format="HH:mm"
                  />
                </label>

                <label>
                  <span>Конец</span>
                  <TimePicker
                    value={toDayjsTime(row.endTime)}
                    onChange={(value) =>
                      updateRow(row.dayOfWeek, {
                        endTime: value ? value.format('HH:mm:ss') : row.endTime,
                      })
                    }
                    format="HH:mm"
                  />
                </label>

                <label>
                  <span>Начало обеда</span>
                  <TimePicker
                    allowClear
                    value={toDayjsTime(row.breakStartTime)}
                    onChange={(value) =>
                      updateRow(row.dayOfWeek, {
                        breakStartTime: value ? value.format('HH:mm:ss') : null,
                      })
                    }
                    format="HH:mm"
                  />
                </label>

                <label>
                  <span>Конец обеда</span>
                  <TimePicker
                    allowClear
                    value={toDayjsTime(row.breakEndTime)}
                    onChange={(value) =>
                      updateRow(row.dayOfWeek, {
                        breakEndTime: value ? value.format('HH:mm:ss') : null,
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
                    value={row.slotDurationMinutes}
                    onChange={(value) =>
                      updateRow(row.dayOfWeek, { slotDurationMinutes: Number(value ?? 30) })
                    }
                  />
                </label>
              </div>

              <div className="admin-page__actions">
                <button
                  type="button"
                  className="admin-page__button admin-page__button--primary"
                  disabled={savingDay === row.dayOfWeek}
                  onClick={async () => {
                    setSavingDay(row.dayOfWeek)
                    try {
                      await onSave(row)
                    } finally {
                      setSavingDay(null)
                    }
                  }}
                >
                  {savingDay === row.dayOfWeek ? 'Сохранение...' : 'Сохранить день'}
                </button>
              </div>
            </div>
          )
        })}
      </div>
    </section>
  )
}

export default ScheduleTemplateEditor
