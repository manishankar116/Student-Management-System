import { useEffect, useState } from 'react'
import {
  API_BASE_URL,
  authHeaders,
  checkUser,
  formatDate,
  getRequiredIdFromStorage,
  getStoredCollection,
  upsertCollectionItem,
} from '../helpers'
import '../Styles/roleScreens.css'

const Announcements = () => {
  const user = checkUser()
  const isTeacher = user?.role === 'TEACHER'
  const [announcements, setAnnouncements] = useState([])
  const [error, setError] = useState('')
  const [message, setMessage] = useState('')
  const [schools, setSchools] = useState(getStoredCollection('schoolOptions'))
  const [form, setForm] = useState({ title: '', description: '', schoolId: '' })

  useEffect(() => {
    if (!isTeacher) {
      loadParentAnnouncements()
    }
    setSchools(getStoredCollection('schoolOptions'))
  }, [])

  const loadParentAnnouncements = async () => {
    try {
      const parentId = getRequiredIdFromStorage('parentId', 'Parent ID')
      const response = await fetch(`${API_BASE_URL}/api/parent/${parentId}/child-overview`, { headers: authHeaders() })
      if (!response.ok) throw new Error('Unable to fetch announcement data.')
      const data = await response.json()
      setAnnouncements(data.announcements ?? [])
      ;(data.announcements ?? []).forEach((item) => {
        upsertCollectionItem('schoolOptions', { id: item.schoolId, name: `School ${item.schoolId}` })
      })
      setSchools(getStoredCollection('schoolOptions'))
    } catch (fetchError) {
      setError(fetchError.message)
    }
  }

  const handleSubmit = async (event) => {
    event.preventDefault()
    setError('')
    setMessage('')

    try {
      const response = await fetch(`${API_BASE_URL}/api/teacher/announcements`, {
        method: 'POST',
        headers: authHeaders(),
        body: JSON.stringify({ ...form, schoolId: Number(form.schoolId) }),
      })
      if (!response.ok) throw new Error('Failed to create announcement.')
      const data = await response.json()
      setAnnouncements((prev) => [data, ...prev])
      upsertCollectionItem('schoolOptions', { id: data.schoolId, name: `School ${data.schoolId}` })
      setSchools(getStoredCollection('schoolOptions'))
      setMessage('Announcement published.')
    } catch (submitError) {
      setError(submitError.message)
    }
  }

  return (
    <div className="role-screen">
      {isTeacher ? (
        <form className="role-card" onSubmit={handleSubmit}>
          <h2>Post Announcement</h2>
          <div className="role-form-grid">
            <label>Title<input value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} required /></label>
            <label>School<select value={form.schoolId} onChange={(e) => setForm({ ...form, schoolId: e.target.value })} required><option value="">Select school</option>{schools.map((s) => <option key={s.id} value={s.id}>{s.name}</option>)}</select></label>
            <label style={{ gridColumn: '1 / -1' }}>Description<textarea value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} required /></label>
          </div>
          <button className="role-btn" type="submit">Publish</button>
          {message && <p className="role-msg role-msg--ok">{message}</p>}
          {error && <p className="role-msg role-msg--error">{error}</p>}
        </form>
      ) : (
        <div className="role-card">
          <h2>Announcements</h2>
          <p className="role-meta">Parent ID is auto-read from localStorage.</p>
          <button className="role-btn" type="button" onClick={loadParentAnnouncements}>Refresh Announcements</button>
          {error && <p className="role-msg role-msg--error">{error}</p>}
        </div>
      )}

      <div className="record-grid">
        {announcements.map((item) => (
          <article className="record-item" key={item.id}>
            <h4>{item.title}</h4>
            <p>{item.description}</p>
            <p><strong>Created:</strong> {formatDate(item.createdAt)}</p>
            <p><strong>School:</strong> {item.schoolId}</p>
          </article>
        ))}
        {!announcements.length && <p className="role-meta">No announcements found.</p>}
      </div>
    </div>
  )
}

export default Announcements
