import { useEffect, useState } from 'react'
import {
  API_BASE_URL,
  authHeaders,
  checkUser,
  formatDate,
  getRequiredIdFromStorage,
  getStoredCollection,
} from '../helpers'
import '../Styles/roleScreens.css'

const Homework = () => {
  const user = checkUser()
  const isTeacher = user?.role === 'TEACHER'
  const [homeworkList, setHomeworkList] = useState([])
  const [message, setMessage] = useState('')
  const [error, setError] = useState('')
  const [classes, setClasses] = useState([])
  const [subjects, setSubjects] = useState(getStoredCollection('subjectOptions'))
  const [form, setForm] = useState({
    title: '',
    description: '',
    assignedDate: '',
    dueDate: '',
    classId: '',
    subjectId: '',
  })

  useEffect(() => {
    if (isTeacher) {
      fetch(`${API_BASE_URL}/api/teacher/classes`, { headers: authHeaders() })
        .then((res) => (res.ok ? res.json() : Promise.reject(new Error('Unable to load classes'))))
        .then(setClasses)
        .catch((err) => setError(err.message))

      setSubjects(getStoredCollection('subjectOptions'))
    } else {
      loadParentHomework()
    }
  }, [])

  const loadParentHomework = async () => {
    try {
      const parentId = getRequiredIdFromStorage('parentId', 'Parent ID')
      const response = await fetch(`${API_BASE_URL}/api/parent/${parentId}/child-overview`, { headers: authHeaders() })
      if (!response.ok) throw new Error('Unable to fetch homework data.')
      const data = await response.json()
      setHomeworkList(data.homework ?? [])
    } catch (fetchError) {
      setError(fetchError.message)
    }
  }

  const handleTeacherSubmit = async (event) => {
    event.preventDefault()
    setMessage('')
    setError('')

    try {
      const teacherId = getRequiredIdFromStorage('teacherId', 'Teacher ID')
      const response = await fetch(`${API_BASE_URL}/api/teacher/homework`, {
        method: 'POST',
        headers: authHeaders(),
        body: JSON.stringify({
          ...form,
          teacherId,
          classId: Number(form.classId),
          subjectId: Number(form.subjectId),
        }),
      })

      if (!response.ok) throw new Error('Failed to create homework.')
      const data = await response.json()
      setHomeworkList((prev) => [data, ...prev])
      setMessage('Homework created successfully.')
    } catch (submitError) {
      setError(submitError.message)
    }
  }

  return (
    <div className="role-screen">
      {isTeacher ? (
        <form className="role-card" onSubmit={handleTeacherSubmit}>
          <h2>Post Homework</h2>
          <p className="role-meta">Teacher ID is auto-read from localStorage.</p>
          <div className="role-form-grid">
            <label>Title<input value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} required /></label>
            <label>Assigned Date<input type="date" value={form.assignedDate} onChange={(e) => setForm({ ...form, assignedDate: e.target.value })} required /></label>
            <label>Due Date<input type="date" value={form.dueDate} onChange={(e) => setForm({ ...form, dueDate: e.target.value })} required /></label>
            <label>Class<select value={form.classId} onChange={(e) => setForm({ ...form, classId: e.target.value })} required><option value="">Select class</option>{classes.map((cls) => <option key={cls.id} value={cls.id}>{cls.className} - {cls.section}</option>)}</select></label>
            <label>Subject<select value={form.subjectId} onChange={(e) => setForm({ ...form, subjectId: e.target.value })} required><option value="">Select subject</option>{subjects.map((subject) => <option key={subject.id} value={subject.id}>{subject.name}</option>)}</select></label>
            <label style={{ gridColumn: '1 / -1' }}>Description<textarea value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} required /></label>
          </div>
          <button className="role-btn" type="submit">Create Homework</button>
          {message && <p className="role-msg role-msg--ok">{message}</p>}
          {error && <p className="role-msg role-msg--error">{error}</p>}
        </form>
      ) : (
        <div className="role-card">
          <h2>Homework</h2>
          <p className="role-meta">Parent ID is auto-read from localStorage.</p>
          <button className="role-btn" onClick={loadParentHomework} type="button">Refresh Homework</button>
          {error && <p className="role-msg role-msg--error">{error}</p>}
        </div>
      )}

      <div className="record-grid">
        {homeworkList.map((item) => (
          <article className="record-item" key={item.id}>
            <h4>{item.title}</h4>
            <p>{item.description}</p>
            <p><strong>Assigned:</strong> {formatDate(item.assignedDate)}</p>
            <p><strong>Due:</strong> {formatDate(item.dueDate)}</p>
            <p><strong>Class:</strong> {item.classId}</p>
            <p><strong>Subject:</strong> {item.subjectName || item.subjectId}</p>
            <p><strong>Teacher:</strong> {item.teacherName || 'You'}</p>
          </article>
        ))}
        {!homeworkList.length && <p className="role-meta">No homework found.</p>}
      </div>
    </div>
  )
}

export default Homework
