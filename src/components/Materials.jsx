
import Management from './Management'

function Materials({ onBack }) {
  return (
    <Management
      title="Materials"
      description="Manage construction materials and stock records."
      tableName="materials"
      icon="📦"
      onBack={onBack}
      searchFields={['name', 'category', 'supplier', 'unit']}
      fields={[
        {
          name: 'name',
          label: 'Material Name',
          required: true
        },
        {
          name: 'category',
          label: 'Category',
          type: 'select',
          required: true,
          options: [
            'Cement',
            'Steel',
            'Bricks',
            'Sand',
            'Crush',
            'Wood',
            'Electrical',
            'Plumbing',
            'Paint',
            'Other'
          ]
        },
        {
          name: 'quantity',
          label: 'Quantity',
          type: 'number',
          required: true
        },
        {
          name: 'unit',
          label: 'Unit',
          type: 'select',
          required: true,
          options: [
            'Bags',
            'Kg',
            'Ton',
            'Pieces',
            'Bricks',
            'Cubic Feet',
            'Cubic Meter',
            'Liters',
            'Feet',
            'Other'
          ]
        },
        {
          name: 'supplier',
          label: 'Supplier Name'
        },
        {
          name: 'notes',
          label: 'Additional Notes',
          type: 'textarea',
          fullWidth: true
        }
      ]}
      columns={[
        { key: 'name', label: 'Material' },
        { key: 'category', label: 'Category' },
        { key: 'quantity', label: 'Quantity' },
        { key: 'unit', label: 'Unit' },
        { key: 'supplier', label: 'Supplier' }
      ]}
    />
  )
}

export default Materials
