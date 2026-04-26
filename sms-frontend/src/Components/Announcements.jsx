import { useEffect, useState } from 'react'
import { API_BASE_URL, authHeaders, checkUser, formatDate, getStoredNumericValue, setStoredNumericValue } from '../helpers'
import '../Styles/roleScreens.css'

const Announcements = () => {
  const user = checkUser()
  const isTeacher = user?.role === 'TEACHER'
  const [parentId, setParentId] = useState(getStoredNumericValue('parentId'))
  const [announcements, setAnnouncements] = useState([])
  const [error, setError] = useState('')
  const [message, setMessage] = useState('')
  const [form, setForm] = useState({ title: '', description: '', schoolId: getStoredNumericValue('schoolId') })

  const loadParentAnnouncements = async () => {
    if (!parentId) return
    try {
      const response = await fetch(`${API_BASE_URL}/api/parent/${parentId}/child-overview`, { headers: authHeaders() })
      if (!response.ok) throw new Error('Unable to fetch announcement data.')
      const data = await response.json()
      setAnnouncements(data.announcements ?? [])
    } catch (fetchError) { setError(fetchError.message) }
  }

  useEffect(() => { if (!isTeacher && parentId) loadParentAnnouncements() }, [])

  const handleSubmit = async (event) => {
    event.preventDefault(); setError(''); setMessage('')
    try {
      const response = await fetch(`${API_BASE_URL}/api/teacher/announcements`, { method: 'POST', headers: authHeaders(), body: JSON.stringify({ ...form, schoolId: Number(form.schoolId) }) })
      if (!response.ok) throw new Error('Failed to create announcement.')
      const data = await response.json(); setAnnouncements((prev) => [data, ...prev]); setStoredNumericValue('schoolId', form.schoolId); setMessage('Announcement published.')
    } catch (submitError) { setError(submitError.message) }
  }

  return (
    <div className="role-screen">
      {isTeacher ? (
        <form className="role-card" onSubmit={handleSubmit}>
          <h2>Post Announcement</h2>
          <div className="role-form-grid">
            <label>Title<input value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} required /></label>
            <label>School ID<input type="number" value={form.schoolId} onChange={(e) => setForm({ ...form, schoolId: e.target.value })} required /></label>
            <label style={{ gridColumn: '1 / -1' }}>Description<textarea value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} required /></label>
          </div>
          <button className="role-btn" type="submit">Publish</button>
          {message && <p className="role-msg role-msg--ok">{message}</p>}
          {error && <p className="role-msg role-msg--error">{error}</p>}
        </form>
      ) : (
        <div className="role-card"><h2>Announcements</h2><div className="role-form-grid"><label>Parent ID<input type="number" value={parentId} onChange={(e) => setParentId(e.target.value)} /></label></div><button className="role-btn" type="button" onClick={() => { setStoredNumericValue('parentId', parentId); loadParentAnnouncements() }}>Load Announcements</button>{error && <p className="role-msg role-msg--error">{error}</p>}</div>
      )}

      <div className="role-card">
        <table className="role-table"><thead><tr><th>Id</th><th>Title</th><th>Description</th><th>Created</th><th>School ID</th></tr></thead>
          <tbody>{announcements.map((item) => <tr key={item.id}><td>{item.id}</td><td>{item.title}</td><td>{item.description}</td><td>{formatDate(item.createdAt)}</td><td>{item.schoolId}</td></tr>)}</tbody></table>
      </div>
    </div>
  )
}

export default Announcements
