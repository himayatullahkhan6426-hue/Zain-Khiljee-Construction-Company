
import { useState } from 'react'
import { useLiveQuery } from 'dexie-react-hooks'
import db from '../database/db'
import './Clients.css'

function Clients({ onBack }) {
  const clients = useLiveQuery(
    () => db.clients.orderBy('createdAt').reverse().toArray(),
    [],
    []
  )

  const [search, setSearch] = useState('')
  const [showForm, setShowForm] = useState(false)
  const [editingClient, setEditingClient] = useState(null)

  const [formData, setFormData] = useState({
    name: '',
    phone: '',
    email: '',
    address: '',
    notes: ''
  })

  const [error, setError] = useState('')

  const filteredClients = clients.filter(client => {
    const query = search.toLowerCase()

    return (
      client.name.toLowerCase().includes(query) ||
      client.phone.toLowerCase().includes(query) ||
      (client.email || '').toLowerCase().includes(query)
    )
  })

  function openAddForm() {
    setEditingClient(null)

    setFormData({
      name: '',
      phone: '',
      email: '',
      address: '',
      notes: ''
    })

    setError('')
    setShowForm(true)
  }

  function openEditForm(client) {
    setEditingClient(client)

    setFormData({
      name: client.name || '',
      phone: client.phone || '',
      email: client.email || '',
      address: client.address || '',
      notes: client.notes || ''
    })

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

    const name = formData.name.trim()
    const phone = formData.phone.trim()

    if (!name) {
      setError('Please enter client name.')
      return
    }

    if (!phone) {
      setError('Please enter phone number.')
      return
    }

    try {
      const duplicate = await db.clients
        .where('phone')
        .equals(phone)
        .first()

      if (duplicate && duplicate.id !== editingClient?.id) {
        setError('A client with this phone number already exists.')
        return
      }

      const now = new Date().toISOString()

      const clientData = {
        ...formData,
        name,
        phone,
        email: formData.email.trim(),
        address: formData.address.trim(),
        notes: formData.notes.trim(),
        updatedAt: now
      }

      if (editingClient) {
        await db.clients.update(editingClient.id, clientData)
      } else {
        await db.clients.add({
          ...clientData,
          createdAt: now
        })
      }

      setShowForm(false)
      setEditingClient(null)
    } catch (err) {
      console.error(err)
      setError('Unable to save client. Please try again.')
    }
  }

  async function deleteClient(client) {
    const confirmed = window.confirm(
      `Are you sure you want to delete ${client.name}?`
    )

    if (!confirmed) return

    try {
      await db.clients.delete(client.id)
    } catch (err) {
      console.error(err)
      alert('Unable to delete client.')
    }
  }

  return (
    <div className="clients-page">

      <header className="clients-header">

        <div className="clients-heading">
          <button
            className="clients-back-btn"
            onClick={onBack}
          >
            ← Dashboard
          </button>

          <h1>Clients Management</h1>

          <p>Manage your construction company clients.</p>
        </div>

        <button
          className="add-client-btn"
          onClick={openAddForm}
        >
          + Add New Client
        </button>

      </header>

      <section className="clients-stats">

        <div className="clients-stat-card">
          <span>Total Clients</span>
          <h2>{clients.length}</h2>
        </div>

        <div className="clients-stat-card">
          <span>Search Results</span>
          <h2>{filteredClients.length}</h2>
        </div>

      </section>

      <section className="clients-content">

        <div className="clients-toolbar">
          <h2>All Clients</h2>

          <input
            type="search"
            placeholder="Search by name, phone or email..."
            value={search}
            onChange={e => setSearch(e.target.value)}
          />
        </div>

        {filteredClients.length === 0 ? (

          <div className="clients-empty">
            <div className="clients-empty-icon">👥</div>

            <h3>
              {search ? 'No matching clients found' : 'No clients yet'}
            </h3>

            <p>
              {search
                ? 'Try another search term.'
                : 'Add your first client to get started.'}
            </p>

            {!search && (
              <button
                className="add-client-btn"
                onClick={openAddForm}
              >
                + Add First Client
              </button>
            )}
          </div>

        ) : (

          <div className="clients-table-wrapper">

            <table className="clients-table">

              <thead>
                <tr>
                  <th>#</th>
                  <th>Client Name</th>
                  <th>Phone</th>
                  <th>Email</th>
                  <th>Address</th>
                  <th>Actions</th>
                </tr>
              </thead>

              <tbody>
                {filteredClients.map((client, index) => (
                  <tr key={client.id}>

                    <td>{index + 1}</td>

                    <td className="client-name-cell">
                      {client.name}
                    </td>

                    <td>{client.phone}</td>

                    <td>{client.email || '—'}</td>

                    <td>{client.address || '—'}</td>

                    <td>
                      <div className="client-actions">

                        <button
                          className="edit-client-btn"
                          onClick={() => openEditForm(client)}
                        >
                          Edit
                        </button>

                        <button
                          className="delete-client-btn"
                          onClick={() => deleteClient(client)}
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
          className="client-modal-overlay"
          onClick={() => setShowForm(false)}
        >

          <div
            className="client-modal"
            onClick={e => e.stopPropagation()}
          >

            <div className="client-modal-header">

              <div>
                <h2>
                  {editingClient ? 'Edit Client' : 'Add New Client'}
                </h2>

                <p>Enter the client's information below.</p>
              </div>

              <button
                className="close-client-modal"
                onClick={() => setShowForm(false)}
              >
                ×
              </button>

            </div>

            <form onSubmit={handleSubmit}>

              <div className="client-form-grid">

                <div className="client-form-group">
                  <label>Client Name *</label>

                  <input
                    name="name"
                    value={formData.name}
                    onChange={handleChange}
                    placeholder="Enter client name"
                    required
                  />
                </div>

                <div className="client-form-group">
                  <label>Phone Number *</label>

                  <input
                    name="phone"
                    type="tel"
                    value={formData.phone}
                    onChange={handleChange}
                    placeholder="03XXXXXXXXX"
                    required
                  />
                </div>

                <div className="client-form-group">
                  <label>Email Address</label>

                  <input
                    name="email"
                    type="email"
                    value={formData.email}
                    onChange={handleChange}
                    placeholder="example@email.com"
                  />
                </div>

                <div className="client-form-group">
                  <label>Address</label>

                  <input
                    name="address"
                    value={formData.address}
                    onChange={handleChange}
                    placeholder="Enter client address"
                  />
                </div>

                <div className="client-form-group full-width">
                  <label>Additional Notes</label>

                  <textarea
                    name="notes"
                    value={formData.notes}
                    onChange={handleChange}
                    placeholder="Additional information..."
                    rows="3"
                  />
                </div>

              </div>

              {error && (
                <div className="client-form-error">
                  {error}
                </div>
              )}

              <div className="client-form-actions">

                <button
                  type="button"
                  className="cancel-client-btn"
                  onClick={() => setShowForm(false)}
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  className="save-client-btn"
                >
                  {editingClient ? 'Update Client' : 'Save Client'}
                </button>

              </div>

            </form>

          </div>

        </div>

      )}

    </div>
  )
}

export default Clients
