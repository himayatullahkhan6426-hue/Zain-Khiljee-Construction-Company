import Dexie from 'dexie'

const db = new Dexie('ZainKhiljeeConstructionDB')

db.version(1).stores({
  settings: 'key'
})

db.version(2).stores({
  settings: 'key',
  clients: '++id, name, phone, email, createdAt',
  materials: '++id, name, category, createdAt',
  workers: '++id, name, phone, role, createdAt',
  engineers: '++id, name, phone, specialization, createdAt'
})

db.version(3).stores({
  settings: 'key',
  clients: '++id, name, phone, email, createdAt',
  materials: '++id, name, category, createdAt',
  workers: '++id, name, phone, role, createdAt',
  engineers: '++id, name, phone, specialization, createdAt',
  workerAttendance: '++id, workerId, date, [workerId+date], status, createdAt',
  workerPayments: '++id, workerId, date, createdAt'
})

export default db