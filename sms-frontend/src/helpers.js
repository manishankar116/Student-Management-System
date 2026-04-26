const SEVEN_DAYS_IN_MS = 7 * 24 * 60 * 60 * 1000
export const API_BASE_URL = 'http://localhost:8080'

export const getLoginExpiry = () => {
  const storedExpiry = localStorage.getItem('loginExpiry')
  const parsedExpiry = Number(storedExpiry)

  if (!Number.isFinite(parsedExpiry)) {
    return null
  }

  return parsedExpiry
}

export const persistLogin = ({ token, role, username }) => {
  const expiryTime = Date.now() + SEVEN_DAYS_IN_MS

  localStorage.setItem('token', token)
  localStorage.setItem('role', role)
  localStorage.setItem('username', username)
  localStorage.setItem('loginExpiry', String(expiryTime))
}

export const clearLogin = () => {
  localStorage.removeItem('token')
  localStorage.removeItem('role')
  localStorage.removeItem('username')
  localStorage.removeItem('loginExpiry')
}

export const checkUser = () => {
  const storedRole = localStorage.getItem('role')
  const storedToken = localStorage.getItem('token')
  const loginExpiry = getLoginExpiry()

  if (!storedRole || !storedToken || !loginExpiry || Date.now() > loginExpiry) {
    clearLogin()
    return null
  }

  return {
    role: storedRole,
    token: storedToken,
    username: localStorage.getItem('username') ?? '',
    loginExpiry,
  }
}

export const authHeaders = () => {
  const token = checkUser()?.token

  return {
    'Content-Type': 'application/json',
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
  }
}

export const getStoredNumericValue = (key, fallback = '') => {
  const value = localStorage.getItem(key)
  return value ?? fallback
}

export const setStoredNumericValue = (key, value) => {
  if (!value) {
    localStorage.removeItem(key)
    return
  }

  localStorage.setItem(key, String(value))
}

export const getStoredCollection = (key) => {
  try {
    const raw = localStorage.getItem(key)
    const parsed = raw ? JSON.parse(raw) : []
    return Array.isArray(parsed) ? parsed : []
  } catch {
    return []
  }
}

export const upsertCollectionItem = (key, incomingItem, uniqueKey = 'id') => {
  if (!incomingItem || incomingItem[uniqueKey] == null) {
    return
  }

  const current = getStoredCollection(key)
  const existingIndex = current.findIndex((item) => item[uniqueKey] === incomingItem[uniqueKey])

  if (existingIndex === -1) {
    current.push(incomingItem)
  } else {
    current[existingIndex] = { ...current[existingIndex], ...incomingItem }
  }

  localStorage.setItem(key, JSON.stringify(current))
}

export const getRequiredIdFromStorage = (key, label) => {
  const value = getStoredNumericValue(key)
  if (!value) {
    throw new Error(`${label} is missing in localStorage. Please login/profile sync first.`)
  }

  return Number(value)
}

export let percentage = 0

export const centerTextPlugin = {
  id: 'centerText',
  beforeDraw: (chart) => {
    const { width } = chart
    const { height } = chart
    const ctx = chart.ctx

    ctx.restore()

    const fontSize = (height / 100).toFixed(2)
    ctx.font = `${fontSize}em sans-serif`
    ctx.textBaseline = 'middle'
    ctx.textAlign = 'center'

    const text = `${percentage.toFixed(0)}%`
    const x = width / 2
    const y = height / 2

    ctx.fillText(text, x, y)
    ctx.save()
  },
}

export const formatDate = (dateString) => {
  if (!dateString) {
    return '--'
  }

  const date = new Date(dateString)

  return date.toLocaleDateString('en-US', {
    weekday: 'short',
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  })
}

export const caluclateAttendancePercentage = (attendanceData) => {
  const safeData = attendanceData ?? []
  const totalDays = safeData.length
  const presentDays = safeData.filter((record) => record.status === 'PRESENT').length
  const absentDays = safeData.filter((record) => record.status === 'ABSENT').length
  percentage = totalDays > 0 ? (presentDays / totalDays) * 100 : 0

  return {
    totalDays,
    presentDays,
    absentDays,
    percentage: percentage.toFixed(2),
  }
}
