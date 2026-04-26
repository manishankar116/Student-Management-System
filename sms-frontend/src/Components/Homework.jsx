import { useEffect, useState } from 'react'
import {
  API_BASE_URL,
  authHeaders,
  checkUser,
  formatDate,
  getStoredNumericValue,
  setStoredNumericValue,
} from '../helpers'
import '../Styles/roleScreens.css'

const Homework = () => {
  const user = checkUser()
  const isTeacher = user?.role === 'TEACHER'
  const [parentId, setParentId] = useState(getStoredNumericValue('parentId'))
  const [homeworkList, setHomeworkList] = useState([])
  const [message, setMessage] = useState('')
  const [error, setError] = useState('')
  const [form, setForm] = useState({
    title: '',
    description: '',
    assignedDate: '',
    dueDate: '',
    teacherId: getStoredNumericValue('teacherId'),
    classId: '',
    subjectId: '',
  })

  const loadParentHomework = async () => {
    if (!parentId) return

    try {
      const response = await fetch(`${API_BASE_URL}/api/parent/${parentId}/child-overview`, { headers: authHeaders() })
      if (!response.ok) throw new Error('Unable to fetch homework data.')
      const data = await response.json()
      setHomeworkList(data.homework ?? [])
    } catch (fetchError) {
      setError(fetchError.message)
    }
  }

  useEffect(() => {
    if (!isTeacher && parentId) {
      loadParentHomework()
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  const handleTeacherSubmit = async (event) => {
    event.preventDefault()
    setMessage('')
    setError('')

    try {
      const response = await fetch(`${API_BASE_URL}/api/teacher/homework`, {
        method: 'POST',
        headers: authHeaders(),
        body: JSON.stringify({
          ...form,
          teacherId: Number(form.teacherId),
          classId: Number(form.classId),
          subjectId: Number(form.subjectId),
        }),
      })

      if (!response.ok) throw new Error('Failed to create homework.')
      const data = await response.json()

      setStoredNumericValue('teacherId', form.teacherId)
      setHomeworkList((prev) => [data, ...prev])
      setMessage('Homework created successfully.')
    } catch (submitError) {
      setError(submitError.message)
    }
  }

  if (isTeacher) {
    return (
      <div className="role-screen">
        <form className="role-card" onSubmit={handleTeacherSubmit}>
          <h2>Post Homework</h2>
          <div className="role-form-grid">
            <label>Title<input value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} required /></label>
            <label>Assigned Date<input type="date" value={form.assignedDate} onChange={(e) => setForm({ ...form, assignedDate: e.target.value })} required /></label>
            <label>Due Date<input type="date" value={form.dueDate} onChange={(e) => setForm({ ...form, dueDate: e.target.value })} required /></label>
            <label>Teacher ID<input type="number" value={form.teacherId} onChange={(e) => setForm({ ...form, teacherId: e.target.value })} required /></label>
            <label>Class ID<input type="number" value={form.classId} onChange={(e) => setForm({ ...form, classId: e.target.value })} required /></label>
            <label>Subject ID<input type="number" value={form.subjectId} onChange={(e) => setForm({ ...form, subjectId: e.target.value })} required /></label>
            <label style={{ gridColumn: '1 / -1' }}>Description<textarea value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} required /></label>
          </div>
          <button className="role-btn" type="submit">Create Homework</button>
          {message && <p className="role-msg role-msg--ok">{message}</p>}
          {error && <p className="role-msg role-msg--error">{error}</p>}
        </form>

        <div className="role-card">
          <h3>Recently Posted</h3>
          <table className="role-table"><thead><tr><th>Id</th><th>Title</th><th>Description</th><th>Assigned</th><th>Due</th><th>Teacher</th><th>Class</th><th>Subject</th></tr></thead>
            <tbody>
              {homeworkList.map((item) => <tr key={item.id}><td>{item.id}</td><td>{item.title}</td><td>{item.description}</td><td>{formatDate(item.assignedDate)}</td><td>{formatDate(item.dueDate)}</td><td>{item.teacherName || form.teacherId}</td><td>{item.classId}</td><td>{item.subjectName || item.subjectId}</td></tr>)}
            </tbody></table>
        </div>
      </div>
    )
  }

  return (
    <div className="role-screen">
      <div className="role-card">
        <h2>Homework</h2>
        <div className="role-form-grid"><label>Parent ID<input type="number" value={parentId} onChange={(e) => setParentId(e.target.value)} /></label></div>
        <button className="role-btn" onClick={() => { setStoredNumericValue('parentId', parentId); loadParentHomework() }} type="button">Load Homework</button>
        {error && <p className="role-msg role-msg--error">{error}</p>}
      </div>
      <div className="role-card">
        <table className="role-table"><thead><tr><th>Id</th><th>Title</th><th>Description</th><th>Assigned</th><th>Due</th><th>Teacher</th><th>Class</th><th>Subject</th></tr></thead>
          <tbody>{homeworkList.map((item) => <tr key={item.id}><td>{item.id}</td><td>{item.title}</td><td>{item.description}</td><td>{formatDate(item.assignedDate)}</td><td>{formatDate(item.dueDate)}</td><td>{item.teacherName}</td><td>{item.classId}</td><td>{item.subjectName}</td></tr>)}</tbody></table>
      </div>
    </div>
  )
}

export default Homework
