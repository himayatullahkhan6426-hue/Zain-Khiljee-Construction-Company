
import { useState } from 'react'
import { useLiveQuery } from 'dexie-react-hooks'
import db from '../database/db'
import './Management.css'

function Management({
  title,
  description,
  tableName,
  fields,
  columns,
  icon,
  searchFields,
  onBack,
  onRecordClick
}) {
  const records = useLiveQuery(
    () => db[tableName].orderBy('createdAt').reverse().toArray(),
    [tableName],
    []
  )

  const [search, setSearch] = useState('')
  const [showForm, setShowForm] = useState(false)
  const [editingRecord, setEditingRecord] = useState(null)
  const [error, setError] = useState('')

  const emptyForm = Object.fromEntries(
    fields.map(field => [field.name, ''])
  )

  const [formData, setFormData] = useState(emptyForm)

  const filteredRecords = records.filter(record =>
    searchFields.some(field =>
      String(record[field] ?? '')
        .toLowerCase()
        .includes(search.toLowerCase())
    )
  )

  function openAddForm() {
    setEditingRecord(null)
    setFormData({ ...emptyForm })
    setError('')
    setShowForm(true)
  }

  function openEditForm(record) {
    setEditingRecord(record)

    setFormData(
      Object.fromEntries(
        fields.map(field => [
          field.name,
          record[field.name] ?? ''
        ])
      )
    )

    setError('')
    setShowForm(true)
  }

  function handleChange(e) {
    const { name, value } = e.target

    setFormData(previous => ({
      ...previous,
      [name]: value
    }))
  }

  async function handleSubmit(e) {
    e.preventDefault()
    setError('')

    for (const field of fields) {
      if (
        field.required &&
        !String(formData[field.name] ?? '').trim()
      ) {
        setError(`${field.label} is required.`)
        return
      }
    }

    try {
      const now = new Date().toISOString()

      const data = {
        ...formData,
        updatedAt: now
      }

      fields.forEach(field => {
        if (field.type === 'number' && data[field.name] !== '') {
          data[field.name] = Number(data[field.name])
        }
      })

      if (editingRecord) {
        await db[tableName].update(editingRecord.id, data)
      } else {
        await db[tableName].add({
          ...data,
          createdAt: now
        })
      }

      setShowForm(false)
      setEditingRecord(null)
      setFormData({ ...emptyForm })
    } catch (err) {
      console.error(err)
      setError('Unable to save record. Please try again.')
    }
  }

  async function deleteRecord(record) {
    const confirmed = window.confirm(
      `Are you sure you want to delete ${record[fields[0].name]}?`
    )

    if (!confirmed) return

    try {
      await db[tableName].delete(record.id)
    } catch (err) {
      console.error(err)
      alert('Unable to delete record.')
    }
  }

  function handleRecordClick(record) {
    if (typeof onRecordClick === 'function') {
      onRecordClick(record)
    }
  }

  return (
    <div className="management-page">

      <header className="management-header">
        <div className="management-heading">

          <button
            type="button"
            className="management-back-btn"
            onClick={onBack}
          >
            ← Back to Dashboard
          </button>

          <h1>{icon} {title}</h1>
          <p>{description}</p>

        </div>

        <button
          type="button"
          className="management-add-btn"
          onClick={openAddForm}
        >
          + Add New
        </button>
      </header>

      <section className="management-stats">

        <div className="management-stat-card">
          <span>Total {title}</span>
          <h2>{records.length}</h2>
        </div>

        <div className="management-stat-card">
          <span>Search Results</span>
          <h2>{filteredRecords.length}</h2>
        </div>

      </section>

      <section className="management-content">

        <div className="management-toolbar">
          <h2>All {title}</h2>

          <input
            type="search"
            placeholder={`Search ${title.toLowerCase()}...`}
            value={search}
            onChange={e => setSearch(e.target.value)}
          />
        </div>

        {filteredRecords.length === 0 ? (

          <div className="management-empty">
            <div className="management-empty-icon">{icon}</div>

            <h3>
              {search
                ? 'No matching records found'
                : `No ${title.toLowerCase()} yet`}
            </h3>

            <p>
              {search
                ? 'Try another search term.'
                : 'Add your first record to get started.'}
            </p>

            {!search && (
              <button
                type="button"
                className="management-add-btn"
                onClick={openAddForm}
              >
                + Add First Record
              </button>
            )}
          </div>

        ) : (

          <div className="management-table-wrapper">

            <table className="management-table">

              <thead>
                <tr>
                  <th>#</th>

                  {columns.map(column => (
                    <th key={column.key}>
                      {column.label}
                    </th>
                  ))}

                  <th>Actions</th>
                </tr>
              </thead>

              <tbody>
                {filteredRecords.map((record, index) => (

                  <tr
                    key={record.id}
                    className={
                      onRecordClick
                        ? 'management-clickable-row'
                        : ''
                    }
                  >

                    <td>{index + 1}</td>

                    {columns.map(column => (

                      <td
                        key={column.key}
                        onClick={() => handleRecordClick(record)}
                        onKeyDown={e => {
                          if (
                            e.key === 'Enter' ||
                            e.key === ' '
                          ) {
                            e.preventDefault()
                            handleRecordClick(record)
                          }
                        }}
                        role={onRecordClick ? 'button' : undefined}
                        tabIndex={onRecordClick ? 0 : undefined}
                        title={
                          onRecordClick
                            ? 'Click to view worker details'
                            : undefined
                        }
                      >
                        {column.format
                          ? column.format(record[column.key], record)
                          : record[column.key] || '—'}
                      </td>

                    ))}

                    <td>
                      <div className="management-actions">

                        <button
                          type="button"
                          className="management-edit-btn"
                          onClick={() => openEditForm(record)}
                        >
                          Edit
                        </button>

                        <button
                          type="button"
                          className="management-delete-btn"
                          onClick={() => deleteRecord(record)}
                        >
                          Delete
                        </button>

                      </div>
                    </td>

                  </tr>

                ))}
              </tbody>

            </table>

          </div>

        )}

      </section>

      {showForm && (

        <div
          className="management-overlay"
          onClick={() => setShowForm(false)}
        >

          <div
            className="management-modal"
            onClick={e => e.stopPropagation()}
          >

            <div className="management-modal-header">

              <div>
                <h2>
                  {editingRecord
                    ? `Edit ${title}`
                    : `Add New ${title}`}
                </h2>

                <p>Enter the information below.</p>
              </div>

              <button
                type="button"
                className="management-close-btn"
                onClick={() => setShowForm(false)}
              >
                ×
              </button>

            </div>

            <form onSubmit={handleSubmit}>

              <div className="management-form-grid">

                {fields.map(field => (

                  <div
                    className={`management-form-group ${
                      field.fullWidth
                        ? 'management-full-width'
                        : ''
                    }`}
                    key={field.name}
                  >

                    <label htmlFor={field.name}>
                      {field.label}
                      {field.required ? ' *' : ''}
                    </label>

                    {field.type === 'select' ? (

                      <select
                        id={field.name}
                        name={field.name}
                        value={formData[field.name]}
                        onChange={handleChange}
                        required={field.required}
                      >
                        <option value="">
                          Select {field.label}
                        </option>

                        {field.options.map(option => (
                          <option key={option} value={option}>
                            {option}
                          </option>
                        ))}

                      </select>

                    ) : field.type === 'textarea' ? (

                      <textarea
                        id={field.name}
                        name={field.name}
                        value={formData[field.name]}
                        onChange={handleChange}
                        placeholder={field.placeholder || ''}
                        rows="3"
                        required={field.required}
                      />

                    ) : (

                      <input
                        id={field.name}
                        name={field.name}
                        type={field.type || 'text'}
                        value={formData[field.name]}
                        onChange={handleChange}
                        placeholder={field.placeholder || ''}
                        required={field.required}
                        min={field.type === 'number' ? 0 : undefined}
                      />

                    )}

                  </div>

                ))}

              </div>

              {error && (
                <div className="management-error">
                  {error}
                </div>
              )}

              <div className="management-form-actions">

                <button
                  type="button"
                  className="management-cancel-btn"
                  onClick={() => setShowForm(false)}
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  className="management-save-btn"
                >
                  {editingRecord
                    ? 'Update Record'
                    : 'Save Record'}
                </button>

              </div>

            </form>

          </div>

        </div>

      )}

    </div>
  )
}

export default Management
