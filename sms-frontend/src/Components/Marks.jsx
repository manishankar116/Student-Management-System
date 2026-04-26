import { useEffect, useMemo, useState } from 'react'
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

const Marks = () => {
  const user = checkUser()
  const isTeacher = user?.role === 'TEACHER'
  const [marksList, setMarksList] = useState([])
  const [error, setError] = useState('')
  const [message, setMessage] = useState('')
  const [classes, setClasses] = useState([])
  const [students, setStudents] = useState([])
  const [isStudentModalOpen, setIsStudentModalOpen] = useState(false)
  const [selectedStudent, setSelectedStudent] = useState(null)
  const [form, setForm] = useState({ marks: '', maxMarks: '', examId: '', classId: '', status: 'PASS', grade: 'A' })
  const examOptions = useMemo(() => getStoredCollection('examOptions'), [marksList])

  useEffect(() => {
    if (isTeacher) {
      fetch(`${API_BASE_URL}/api/teacher/classes`, { headers: authHeaders() })
        .then((res) => (res.ok ? res.json() : Promise.reject(new Error('Unable to load classes'))))
        .then(setClasses)
        .catch((err) => setError(err.message))
    } else {
      loadParentMarks()
    }
  }, [])

  const loadStudents = async (classId) => {
    if (!classId) {
      setStudents([])
      return
    }

    try {
      const response = await fetch(`${API_BASE_URL}/api/teacher/classes/${classId}/students`, { headers: authHeaders() })
      if (!response.ok) throw new Error('Unable to load students for selected class.')
      setStudents(await response.json())
    } catch (fetchError) {
      setError(fetchError.message)
    }
  }

  const loadParentMarks = async () => {
    try {
      const parentId = getRequiredIdFromStorage('parentId', 'Parent ID')
      const response = await fetch(`${API_BASE_URL}/api/parent/${parentId}/child-overview`, { headers: authHeaders() })
      if (!response.ok) throw new Error('Unable to fetch marks data.')
      const data = await response.json()
      const marks = data.marks ?? []
      setMarksList(marks)
      marks.forEach((item) => {
        upsertCollectionItem('examOptions', { id: item.examId, name: item.examName })
      })
    } catch (fetchError) {
      setError(fetchError.message)
    }
  }

  const handleSubmit = async (event) => {
    event.preventDefault()
    setError('')
    setMessage('')

    if (!selectedStudent) {
      setError('Please select student from popup.')
      return
    }

    try {
      const teacherId = getRequiredIdFromStorage('teacherId', 'Teacher ID')
      const response = await fetch(`${API_BASE_URL}/api/teacher/marks`, {
        method: 'POST',
        headers: authHeaders(),
        body: JSON.stringify({ ...form, marks: Number(form.marks), maxMarks: Number(form.maxMarks), studentId: selectedStudent.id, examId: Number(form.examId), teacherId }),
      })
      if (!response.ok) throw new Error('Failed to create marks record.')

      const data = await response.json()
      setMarksList((prev) => [data, ...prev])
      upsertCollectionItem('examOptions', { id: data.examId, name: data.examName })
      setMessage('Marks saved successfully.')
    } catch (submitError) {
      setError(submitError.message)
    }
  }

  return (
    <div className="role-screen">
      {isTeacher ? (
        <form className="role-card" onSubmit={handleSubmit}>
          <h2>Add Marks</h2>
          <p className="role-meta">Teacher ID is auto-read from localStorage. Student is selected via popup.</p>
          <div className="role-form-grid">
            <label>Class<select value={form.classId} onChange={(e) => { setForm({ ...form, classId: e.target.value }); setSelectedStudent(null); loadStudents(e.target.value) }} required><option value="">Select class</option>{classes.map((cls) => <option key={cls.id} value={cls.id}>{cls.className} - {cls.section}</option>)}</select></label>
            <label>Exam<select value={form.examId} onChange={(e) => setForm({ ...form, examId: e.target.value })} required><option value="">Select exam</option>{examOptions.map((exam) => <option key={exam.id} value={exam.id}>{exam.name}</option>)}</select></label>
            <label>Marks<input type="number" value={form.marks} onChange={(e) => setForm({ ...form, marks: e.target.value })} required /></label>
            <label>Max Marks<input type="number" value={form.maxMarks} onChange={(e) => setForm({ ...form, maxMarks: e.target.value })} required /></label>
            <label>Status<select value={form.status} onChange={(e) => setForm({ ...form, status: e.target.value })}><option value="PASS">PASS</option><option value="FAIL">FAIL</option></select></label>
            <label>Grade<select value={form.grade} onChange={(e) => setForm({ ...form, grade: e.target.value })}><option value="A">A</option><option value="B">B</option><option value="C">C</option><option value="D">D</option><option value="E">E</option><option value="F">F</option><option value="G">G</option></select></label>
          </div>
          <button className="role-btn role-btn--ghost" type="button" onClick={() => setIsStudentModalOpen(true)} disabled={!form.classId}>Select Student</button>
          {selectedStudent && <p className="role-meta">Selected Student: <strong>{selectedStudent.name}</strong> ({selectedStudent.rollNo})</p>}
          <button className="role-btn" type="submit">Save Marks</button>
          {message && <p className="role-msg role-msg--ok">{message}</p>}
          {error && <p className="role-msg role-msg--error">{error}</p>}
        </form>
      ) : (
        <div className="role-card">
          <h2>Marks</h2>
          <p className="role-meta">Parent ID is auto-read from localStorage.</p>
          <button className="role-btn" onClick={loadParentMarks} type="button">Refresh Marks</button>
          {error && <p className="role-msg role-msg--error">{error}</p>}
        </div>
      )}

      <div className="record-grid">
        {marksList.map((item) => (
          <article className="record-item" key={item.id}>
            <h4>{item.examName || `Exam #${item.examId}`}</h4>
            <p><strong>Score:</strong> {item.marks}/{item.maxMarks}</p>
            <p><strong>Student:</strong> {item.studentName || item.studentId}</p>
            <p><strong>Subject:</strong> {item.subjectName || item.subjectId}</p>
            <p><strong>Status:</strong> {item.status}</p>
            <p><strong>Grade:</strong> {item.grade}</p>
            <p><strong>Date:</strong> {formatDate(item.examDate)}</p>
          </article>
        ))}
        {!marksList.length && <p className="role-meta">No marks found.</p>}
      </div>

      {isStudentModalOpen && (
        <div className="modal" role="dialog" aria-modal="true">
          <div className="modal__content">
            <h3>Select Student</h3>
            <div className="student-select-list">
              {students.map((student) => (
                <button
                  key={student.id}
                  type="button"
                  className={`student-select-btn ${selectedStudent?.id === student.id ? 'student-select-btn--active' : ''}`}
                  onClick={() => setSelectedStudent(student)}
                >
                  {student.name} ({student.rollNo})
                </button>
              ))}
              {!students.length && <p className="role-meta">Select class first to load students.</p>}
            </div>
            <div style={{ marginTop: '0.8rem', display: 'flex', gap: '0.6rem' }}>
              <button className="role-btn" type="button" onClick={() => setIsStudentModalOpen(false)}>Done</button>
              <button className="role-btn role-btn--ghost" type="button" onClick={() => { setSelectedStudent(null); setIsStudentModalOpen(false) }}>Clear</button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

export default Marks
