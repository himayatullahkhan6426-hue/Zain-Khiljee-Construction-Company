import { useState } from 'react'
import Management from './Management'
import WorkerDetails from './WorkerDetails'

function Workers({ onBack }) {
  const [selectedWorker, setSelectedWorker] = useState(null)

  if (selectedWorker) {
    return (
      <WorkerDetails
        worker={selectedWorker}
        onBack={() => setSelectedWorker(null)}
        onDashboard={onBack}
      />
    )
  }

  return (
    <Management
      title="Workers"
      description="Manage construction workers and their employment records."
      tableName="workers"
      icon="👷"
      onBack={onBack}
      onRecordClick={setSelectedWorker}
      searchFields={['name', 'phone', 'role', 'address', 'status']}
      fields={[
        { name: 'name', label: 'Worker Name', required: true },
        {
          name: 'phone',
          label: 'Phone Number',
          type: 'tel',
          required: true
        },
        {
          name: 'role',
          label: 'Job Role',
          type: 'select',
          required: true,
          options: [
            'Mason',
            'Labour',
            'Carpenter',
            'Electrician',
            'Plumber',
            'Painter',
            'Welder',
            'Machine Operator',
            'Supervisor',
            'Other'
          ]
        },
        {
          name: 'dailyWage',
          label: 'Daily Wage (PKR)',
          type: 'number',
          required: true
        },
        { name: 'address', label: 'Address' },
        {
          name: 'joiningDate',
          label: 'Joining Date',
          type: 'date'
        },
        {
          name: 'status',
          label: 'Employment Status',
          type: 'select',
          required: true,
          options: ['Active', 'Inactive']
        },
        {
          name: 'notes',
          label: 'Additional Notes',
          type: 'textarea',
          fullWidth: true
        }
      ]}
      columns={[
        { key: 'name', label: 'Worker Name' },
        { key: 'phone', label: 'Phone' },
        { key: 'role', label: 'Job Role' },
        {
          key: 'dailyWage',
          label: 'Daily Wage',
          format: value =>
            value !== undefined && value !== ''
              ? `PKR ${Number(value).toLocaleString()}`
              : '—'
        },
        { key: 'status', label: 'Status' }
      ]}
    />
  )
}

export default Workers