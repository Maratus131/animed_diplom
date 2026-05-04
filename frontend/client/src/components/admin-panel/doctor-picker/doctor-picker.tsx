import { Empty } from 'antd'
import type { DoctorDto } from '../../../types/doctor'

type DoctorPickerProps = {
  doctors: DoctorDto[]
  selectedDoctorId: string | null
  onSelectDoctor: (doctorId: string) => void
}

function DoctorPicker({ doctors, selectedDoctorId, onSelectDoctor }: DoctorPickerProps) {
  return (
    <section className="admin-page__panel" aria-label="Выбор врача">
      <div className="admin-page__panel-head">
        <div>
          <h2 className="admin-page__panel-title">Врач для настройки</h2>
          <p className="admin-page__panel-text">
            Выберите врача, для которого нужно настроить шаблон расписания, исключения и
            опубликовать слоты.
          </p>
        </div>
      </div>

      {doctors.length === 0 ? (
        <Empty description="Врачи не найдены" />
      ) : (
        <div className="admin-page__doctor-list">
          {doctors.map((doctor) => {
            const isActive = doctor.doctor_id === selectedDoctorId

            return (
              <button
                key={doctor.doctor_id}
                type="button"
                className={`admin-page__doctor-card${isActive ? ' admin-page__doctor-card--active' : ''}`}
                onClick={() => onSelectDoctor(doctor.doctor_id)}
              >
                <strong>
                  {doctor.last_name} {doctor.first_name}
                </strong>
                <span>{doctor.specialization_name}</span>
              </button>
            )
          })}
        </div>
      )}
    </section>
  )
}

export default DoctorPicker

