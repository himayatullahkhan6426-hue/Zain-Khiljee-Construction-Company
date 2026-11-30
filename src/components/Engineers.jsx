
import Management from './Management'

function Engineers({ onBack }) {
  return (
    <Management
      title="Engineers"
      description="Manage company engineers and their professional records."
      tableName="engineers"
      icon="👨‍💻"
      onBack={onBack}
      searchFields={[
        'name',
        'phone',
        'email',
        'qualification',
        'specialization',
        'status'
      ]}
      fields={[
        {
          name: 'name',
          label: 'Engineer Name',
          required: true
        },
        {
          name: 'phone',
          label: 'Phone Number',
          type: 'tel',
          required: true
        },
        {
          name: 'email',
          label: 'Email Address',
          type: 'email'
        },
        {
          name: 'qualification',
          label: 'Qualification',
          type: 'select',
          required: true,
          options: [
            'BE Civil Engineering',
            'BS Civil Engineering',
            'BS Electrical Engineering',
            'BS Mechanical Engineering',
            'Diploma of Associate Engineering',
            'Other'
          ]
        },
        {
          name: 'specialization',
          label: 'Specialization',
          type: 'select',
          required: true,
          options: [
            'Structural Engineering',
            'Site Engineering',
            'Construction Engineering',
            'Electrical Engineering',
            'Mechanical Engineering',
            'Quantity Surveying',
            'Other'
          ]
        },
        {
          name: 'experience',
          label: 'Experience (Years)',
          type: 'number'
        },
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
          options: [
            'Active',
            'Inactive'
          ]
        },
        {
          name: 'address',
          label: 'Address',
          fullWidth: true
        },
        {
          name: 'responsibilities',
          label: 'Responsibilities',
          type: 'textarea',
          fullWidth: true
        }
      ]}
      columns={[
        { key: 'name', label: 'Engineer Name' },
        { key: 'qualification', label: 'Qualification' },
        { key: 'specialization', label: 'Specialization' },
        {
          key: 'experience',
          label: 'Experience',
          format: value =>
            value !== undefined && value !== ''
              ? `${value} Years`
              : '—'
        },
        { key: 'status', label: 'Status' }
      ]}
    />
  )
}

export default Engineers
