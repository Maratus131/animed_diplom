import { Empty } from 'antd'
import type { AdminUserOption } from '../../../types/doctor'

type ClientsManagementProps = {
  users: AdminUserOption[]
}

function ClientsManagement({ users }: ClientsManagementProps) {
  const clientUsers = users.filter((user) => user.roles.includes('Client'))

  return (
    <section className="admin-page__panel" aria-label="Клиенты">
      {clientUsers.length === 0 ? (
        <Empty description="Клиенты не найдены" />
      ) : (
        <div className="admin-page__doctor-list">
          {clientUsers.map((user) => (
            <div key={user.id} className="admin-page__doctor-card">
              <strong>{user.login}</strong>
              <span>{user.roles.join(', ')}</span>
            </div>
          ))}
        </div>
      )}
    </section>
  )
}

export default ClientsManagement
