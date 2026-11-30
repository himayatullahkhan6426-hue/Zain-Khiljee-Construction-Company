import { useState } from 'react'
import { useLiveQuery } from 'dexie-react-hooks'
import db from '../database/db'
import './WorkerDetails.css'

function WorkerDetails({ worker, onBack, onDashboard }) {
  const attendance = useLiveQuery(
    () => db.workerAttendance
      .where('workerId')
      .equals(worker.id)
      .toArray(),
    [worker.id],
    []
  )

  const payments = useLiveQuery(
    () => db.workerPayments
      .where('workerId')
      .equals(worker.id)
      .toArray(),
    [worker.id],
    []
  )

  const [attendanceDate, setAttendanceDate] = useState(
    new Date().toISOString().slice(0, 10)
  )
  const [attendanceStatus, setAttendanceStatus] = useState('Present')
  const [paymentDate, setPaymentDate] = useState(
    new Date().toISOString().slice(0, 10)
  )
  const [paymentAmount, setPaymentAmount] = useState('')
  const [paymentNote, setPaymentNote] = useState('')
  const [activeTab, setActiveTab] = useState('attendance')
  const [message, setMessage] = useState('')

  const dailyWage = Number(worker.dailyWage) || 0

  const presentDays = attendance.filter(
    item => item.status === 'Present'
  ).length

  const halfDays = attendance.filter(
    item => item.status === 'Half Day'
  ).length

  const absentDays = attendance.filter(
    item => item.status === 'Absent'
  ).length

  const earnedSalary = attendance.reduce((total, item) => {
    if (item.status === 'Present') return total + dailyWage
    if (item.status === 'Half Day') return total + dailyWage / 2
    return total
  }, 0)

  const totalPaid = payments.reduce(
    (total, item) => total + (Number(item.amount) || 0),
    0
  )

  const remaining = earnedSalary - totalPaid

  const sortedAttendance = [...attendance].sort(
    (a, b) => b.date.localeCompare(a.date)
  )

  const sortedPayments = [...payments].sort(
    (a, b) => b.date.localeCompare(a.date)
  )

  function formatMoney(amount) {
    return `PKR ${Number(amount).toLocaleString('en-PK', {
      maximumFractionDigits: 2
    })}`
  }

  function formatDate(date) {
    if (!date) return '—'

    return new Date(`${date}T00:00:00`).toLocaleDateString(
      'en-PK',
      {
        day: '2-digit',
        month: 'short',
        year: 'numeric'
      }
    )
  }

  async function saveAttendance(e) {
    e.preventDefault()
    setMessage('')

    if (!attendanceDate) {
      setMessage('Please select an attendance date.')
      return
    }

    try {
      const existing = await db.workerAttendance
        .where('[workerId+date]')
        .equals([worker.id, attendanceDate])
        .first()

      if (existing) {
        await db.workerAttendance.update(existing.id, {
          status: attendanceStatus,
          updatedAt: new Date().toISOString()
        })
        setMessage('Attendance updated successfully.')
      } else {
        await db.workerAttendance.add({
          workerId: worker.id,
          date: attendanceDate,
          status: attendanceStatus,
          createdAt: new Date().toISOString()
        })
        setMessage('Attendance saved successfully.')
      }
    } catch (error) {
      console.error(error)
      setMessage('Unable to save attendance.')
    }
  }

  async function savePayment(e) {
    e.preventDefault()
    setMessage('')

    const amount = Number(paymentAmount)

    if (!paymentDate || !amount || amount <= 0) {
      setMessage('Please enter a valid payment date and amount.')
      return
    }

    if (amount > remaining) {
      setMessage('Payment cannot be greater than the remaining salary.')
      return
    }

    try {
      await db.workerPayments.add({
        workerId: worker.id,
        date: paymentDate,
        amount,
        note: paymentNote.trim(),
        createdAt: new Date().toISOString()
      })

      setPaymentAmount('')
      setPaymentNote('')
      setMessage('Payment recorded successfully.')
    } catch (error) {
      console.error(error)
      setMessage('Unable to record payment.')
    }
  }

  async function deleteAttendance(item) {
    if (!window.confirm(`Delete attendance for ${formatDate(item.date)}?`)) {
      return
    }

    try {
      await db.workerAttendance.delete(item.id)
    } catch (error) {
      console.error(error)
      alert('Unable to delete attendance.')
    }
  }

  async function deletePayment(item) {
    if (!window.confirm(`Delete payment of ${formatMoney(item.amount)}?`)) {
      return
    }

    try {
      await db.workerPayments.delete(item.id)
    } catch (error) {
      console.error(error)
      alert('Unable to delete payment.')
    }
  }

  return (
    <div className="worker-details-page">
      <div className="worker-details-header">
        <div>
          <button
            className="worker-back-btn"
            onClick={onBack}
          >
            ← Back to Workers
          </button>

          <h1>👷 Worker Details</h1>
          <p>Complete attendance and salary record</p>
        </div>

        <button
          className="worker-dashboard-btn"
          onClick={onDashboard}
        >
          Dashboard
        </button>
      </div>

      <section className="worker-profile-card">
        <div className="worker-avatar">
          {worker.name?.charAt(0)?.toUpperCase() || 'W'}
        </div>

        <div className="worker-profile-info">
          <h2>{worker.name}</h2>
          <p>{worker.role || 'Worker'}</p>

          <div className="worker-profile-meta">
            <span>📞 {worker.phone || 'No phone'}</span>
            <span>📍 {worker.address || 'No address'}</span>
            <span>📅 Joined: {formatDate(worker.joiningDate)}</span>
          </div>
        </div>

        <span
          className={`worker-status ${
            worker.status === 'Active' ? 'active' : 'inactive'
          }`}
        >
          {worker.status || 'Unknown'}
        </span>
      </section>

      <section className="worker-summary-grid">
        <div className="worker-summary-card">
          <span>Daily Wage</span>
          <h2>{formatMoney(dailyWage)}</h2>
        </div>

        <div className="worker-summary-card">
          <span>Earned Salary</span>
          <h2>{formatMoney(earnedSalary)}</h2>
        </div>

        <div className="worker-summary-card">
          <span>Total Paid</span>
          <h2>{formatMoney(totalPaid)}</h2>
        </div>

        <div className="worker-summary-card remaining">
          <span>Remaining Balance</span>
          <h2>{formatMoney(remaining)}</h2>
        </div>
      </section>

      <section className="worker-attendance-summary">
        <div>
          <span>Present Days</span>
          <strong>{presentDays}</strong>
        </div>
        <div>
          <span>Half Days</span>
          <strong>{halfDays}</strong>
        </div>
        <div>
          <span>Absent Days</span>
          <strong>{absentDays}</strong>
        </div>
        <div>
          <span>Total Attendance Entries</span>
          <strong>{attendance.length}</strong>
        </div>
      </section>

      {worker.notes && (
        <section className="worker-notes">
          <strong>Additional Notes</strong>
          <p>{worker.notes}</p>
        </section>
      )}

      <div className="worker-tabs">
        <button
          className={activeTab === 'attendance' ? 'active' : ''}
          onClick={() => {
            setActiveTab('attendance')
            setMessage('')
          }}
        >
          Attendance
        </button>

        <button
          className={activeTab === 'payments' ? 'active' : ''}
          onClick={() => {
            setActiveTab('payments')
            setMessage('')
          }}
        >
          Salary & Payments
        </button>
      </div>

      {message && (
        <div className="worker-message">
          {message}
        </div>
      )}

      {activeTab === 'attendance' && (
        <>
          <section className="worker-entry-card">
            <h2>Mark Attendance</h2>

            <form
              className="worker-entry-form"
              onSubmit={saveAttendance}
            >
              <div>
                <label>Attendance Date</label>
                <input
                  type="date"
                  value={attendanceDate}
                  onChange={e => setAttendanceDate(e.target.value)}
                  required
                />
              </div>

              <div>
                <label>Status</label>
                <select
                  value={attendanceStatus}
                  onChange={e => setAttendanceStatus(e.target.value)}
                >
                  <option value="Present">Present</option>
                  <option value="Half Day">Half Day</option>
                  <option value="Absent">Absent</option>
                </select>
              </div>

              <button type="submit">
                Save Attendance
              </button>
            </form>

            <p className="worker-help-text">
              Present = full daily wage, Half Day = 50%, Absent = zero salary.
              Saving the same worker's attendance date again will update that record.
            </p>
          </section>

          <section className="worker-history-card">
            <h2>Attendance History</h2>

            {sortedAttendance.length === 0 ? (
              <p className="worker-no-data">
                No attendance records yet.
              </p>
            ) : (
              <div className="worker-history-table-wrapper">
                <table className="worker-history-table">
                  <thead>
                    <tr>
                      <th>Date</th>
                      <th>Status</th>
                      <th>Earned</th>
                      <th>Action</th>
                    </tr>
                  </thead>

                  <tbody>
                    {sortedAttendance.map(item => {
                      const earned =
                        item.status === 'Present'
                          ? dailyWage
                          : item.status === 'Half Day'
                            ? dailyWage / 2
                            : 0

                      return (
                        <tr key={item.id}>
                          <td>{formatDate(item.date)}</td>
                          <td>
                            <span
                              className={`worker-attendance-badge ${
                                item.status.toLowerCase().replace(' ', '-')
                              }`}
                            >
                              {item.status}
                            </span>
                          </td>
                          <td>{formatMoney(earned)}</td>
                          <td>
                            <button
                              className="worker-delete-btn"
                              onClick={() => deleteAttendance(item)}
                            >
                              Delete
                            </button>
                          </td>
                        </tr>
                      )
                    })}
                  </tbody>
                </table>
              </div>
            )}
          </section>
        </>
      )}

      {activeTab === 'payments' && (
        <>
          <section className="worker-entry-card">
            <h2>Record Salary Payment</h2>

            <form
              className="worker-entry-form"
              onSubmit={savePayment}
            >
              <div>
                <label>Payment Date</label>
                <input
                  type="date"
                  value={paymentDate}
                  onChange={e => setPaymentDate(e.target.value)}
                  required
                />
              </div>

              <div>
                <label>Amount (PKR)</label>
                <input
                  type="number"
                  min="1"
                  step="0.01"
                  placeholder="Enter amount"
                  value={paymentAmount}
                  onChange={e => setPaymentAmount(e.target.value)}
                  required
                />
              </div>

              <div>
                <label>Note (Optional)</label>
                <input
                  type="text"
                  placeholder="e.g. Weekly salary"
                  value={paymentNote}
                  onChange={e => setPaymentNote(e.target.value)}
                />
              </div>

              <button
                type="submit"
                disabled={remaining <= 0}
              >
                Record Payment
              </button>
            </form>

            <p className="worker-help-text">
              Current remaining balance: {formatMoney(remaining)}
            </p>
          </section>

          <section className="worker-history-card">
            <h2>Payment History</h2>

            {sortedPayments.length === 0 ? (
              <p className="worker-no-data">
                No payments recorded yet.
              </p>
            ) : (
              <div className="worker-history-table-wrapper">
                <table className="worker-history-table">
                  <thead>
                    <tr>
                      <th>Date</th>
                      <th>Amount</th>
                      <th>Note</th>
                      <th>Action</th>
                    </tr>
                  </thead>

                  <tbody>
                    {sortedPayments.map(item => (
                      <tr key={item.id}>
                        <td>{formatDate(item.date)}</td>
                        <td>{formatMoney(item.amount)}</td>
                        <td>{item.note || '—'}</td>
                        <td>
                          <button
                            className="worker-delete-btn"
                            onClick={() => deletePayment(item)}
                          >
                            Delete
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </section>
        </>
      )}
    </div>
  )
}

export default WorkerDetails