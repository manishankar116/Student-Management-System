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

const Exams = () => {
  const user = checkUser()
  const isTeacher = user?.role === 'TEACHER'
  const [examList, setExamList] = useState([])
  const [message, setMessage] = useState('')
  const [error, setError] = useState('')
  const [classes, setClasses] = useState([])
  const [students, setStudents] = useState([])
  const [schools, setSchools] = useState(getStoredCollection('schoolOptions'))
  const [subjects, setSubjects] = useState(getStoredCollection('subjectOptions'))
  const [form, setForm] = useState({ examName: '', examDate: '', schoolId: '', classId: '', subjectId: '', studentId: '' })

  useEffect(() => {
    if (isTeacher) {
      fetch(`${API_BASE_URL}/api/teacher/classes`, { headers: authHeaders() })
        .then((res) => (res.ok ? res.json() : Promise.reject(new Error('Unable to load classes'))))
        .then(setClasses)
        .catch((err) => setError(err.message))
    } else {
      loadParentExams()
    }
  }, [])

  const loadStudents = async (classId) => {
    if (!classId) {
      setStudents([])
      return
    }

    try {
      const response = await fetch(`${API_BASE_URL}/api/teacher/classes/${classId}/students`, { headers: authHeaders() })
      if (!response.ok) throw new Error('Unable to load students for class.')
      setStudents(await response.json())
    } catch (fetchError) {
      setError(fetchError.message)
    }
  }

  const loadParentExams = async () => {
    try {
      const parentId = getRequiredIdFromStorage('parentId', 'Parent ID')
      const response = await fetch(`${API_BASE_URL}/api/parent/${parentId}/child-overview`, { headers: authHeaders() })
      if (!response.ok) throw new Error('Unable to fetch exam data.')
      const data = await response.json()
      const exams = data.exams ?? []
      setExamList(exams)
      exams.forEach((item) => {
        upsertCollectionItem('examOptions', { id: item.id, name: item.examName })
        upsertCollectionItem('subjectOptions', { id: item.subjectId, name: item.subjectName })
        upsertCollectionItem('schoolOptions', { id: item.schoolId, name: `School ${item.schoolId}` })
      })
    } catch (fetchError) {
      setError(fetchError.message)
    }
  }

  const handleSubmit = async (event) => {
    event.preventDefault()
    setMessage('')
    setError('')

    try {
      const teacherId = getRequiredIdFromStorage('teacherId', 'Teacher ID')
      const response = await fetch(`${API_BASE_URL}/api/teacher/exams`, {
        method: 'POST',
        headers: authHeaders(),
        body: JSON.stringify({ ...form, schoolId: Number(form.schoolId), classId: Number(form.classId), subjectId: Number(form.subjectId), studentId: Number(form.studentId), teacherId }),
      })
      if (!response.ok) throw new Error('Failed to create exam.')

      const data = await response.json()
      setExamList((prev) => [data, ...prev])
      upsertCollectionItem('examOptions', { id: data.id, name: data.examName })
      upsertCollectionItem('subjectOptions', { id: data.subjectId, name: data.subjectName || `Subject ${data.subjectId}` })
      upsertCollectionItem('schoolOptions', { id: data.schoolId, name: `School ${data.schoolId}` })
      setSchools(getStoredCollection('schoolOptions'))
      setSubjects(getStoredCollection('subjectOptions'))
      setMessage('Exam created successfully.')
    } catch (submitError) {
      setError(submitError.message)
    }
  }

  return (
    <div className="role-screen">
      {isTeacher ? (
        <form className="role-card" onSubmit={handleSubmit}>
          <h2>Create Exam</h2>
          <p className="role-meta">Teacher ID is auto-read from localStorage.</p>
          <div className="role-form-grid">
            <label>Exam Name<input value={form.examName} onChange={(e) => setForm({ ...form, examName: e.target.value })} required /></label>
            <label>Exam Date<input type="date" value={form.examDate} onChange={(e) => setForm({ ...form, examDate: e.target.value })} required /></label>
            <label>School<select value={form.schoolId} onChange={(e) => setForm({ ...form, schoolId: e.target.value })} required><option value="">Select school</option>{schools.map((s) => <option key={s.id} value={s.id}>{s.name}</option>)}</select></label>
            <label>Class<select value={form.classId} onChange={(e) => { setForm({ ...form, classId: e.target.value, studentId: '' }); loadStudents(e.target.value) }} required><option value="">Select class</option>{classes.map((cls) => <option key={cls.id} value={cls.id}>{cls.className} - {cls.section}</option>)}</select></label>
            <label>Subject<select value={form.subjectId} onChange={(e) => setForm({ ...form, subjectId: e.target.value })} required><option value="">Select subject</option>{subjects.map((s) => <option key={s.id} value={s.id}>{s.name}</option>)}</select></label>
            <label>Student<select value={form.studentId} onChange={(e) => setForm({ ...form, studentId: e.target.value })} required><option value="">Select student</option>{students.map((student) => <option key={student.id} value={student.id}>{student.name}</option>)}</select></label>
          </div>
          <button className="role-btn" type="submit">Create Exam</button>
          {message && <p className="role-msg role-msg--ok">{message}</p>}
          {error && <p className="role-msg role-msg--error">{error}</p>}
        </form>
      ) : (
        <div className="role-card">
          <h2>Exams</h2>
          <p className="role-meta">Parent ID is auto-read from localStorage.</p>
          <button className="role-btn" type="button" onClick={loadParentExams}>Refresh Exams</button>
          {error && <p className="role-msg role-msg--error">{error}</p>}
        </div>
      )}

      <div className="record-grid">
        {examList.map((item) => (
          <article className="record-item" key={item.id}>
            <h4>{item.examName}</h4>
            <p><strong>Date:</strong> {formatDate(item.examDate)}</p>
            <p><strong>School:</strong> {item.schoolId}</p>
            <p><strong>Class:</strong> {item.className || item.classId}</p>
            <p><strong>Subject:</strong> {item.subjectName || item.subjectId}</p>
            <p><strong>Student:</strong> {item.studentName || item.studentId}</p>
            <p><strong>Teacher:</strong> {item.teacherName || 'You'}</p>
          </article>
        ))}
        {!examList.length && <p className="role-meta">No exams found.</p>}
      </div>
    </div>
  )
}

export default Exams
