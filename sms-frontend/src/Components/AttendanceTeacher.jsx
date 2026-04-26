import { useEffect, useState } from 'react'
import '../Styles/attendanceTeacher.css'
import '../Styles/roleScreens.css'
import {
  API_BASE_URL,
  authHeaders,
  getStoredNumericValue,
  setStoredNumericValue,
} from '../helpers'

const AttendanceTeacher = () => {
  const [classes, setClasses] = useState([])
  const [students, setStudents] = useState([])
  const [date, setDate] = useState('')
  const [selectedClass, setSelectedClass] = useState('')
  const [teacherId, setTeacherId] = useState(getStoredNumericValue('teacherId'))
  const [message, setMessage] = useState('')
  const [error, setError] = useState('')

  useEffect(() => {
    const loadClasses = async () => {
      try {
        const response = await fetch(`${API_BASE_URL}/api/teacher/classes`, { headers: authHeaders() })
        if (!response.ok) {
          throw new Error('Unable to load classes')
        }
        setClasses(await response.json())
      } catch (fetchError) {
        setError(fetchError.message)
      }
    }

    loadClasses()
  }, [])

  const loadStudents = async (classId) => {
    if (!classId) {
      setStudents([])
      return
    }

    setMessage('')
    setError('')

    try {
      const response = await fetch(`${API_BASE_URL}/api/teacher/classes/${classId}/students`, {
        headers: authHeaders(),
      })
      if (!response.ok) {
        throw new Error('Unable to load students for selected class.')
      }

      const data = await response.json()
      setStudents(data.map((student) => ({ ...student, status: 'PRESENT' })))
    } catch (fetchError) {
      setError(fetchError.message)
      setStudents([])
    }
  }

  const updateStatus = (id, status) => {
    setStudents((prev) => prev.map((student) => (student.id === id ? { ...student, status } : student)))
  }

  const handleClassChange = async (value) => {
    setSelectedClass(value)
    await loadStudents(value)
  }

  const handleSubmit = async () => {
    setMessage('')
    setError('')

    if (!selectedClass || !date || !teacherId) {
      setError('Class, date and teacher ID are required.')
      return
    }

    setStoredNumericValue('teacherId', teacherId)

    try {
      const requests = students.map((student) =>
        fetch(`${API_BASE_URL}/api/teacher/attendance`, {
          method: 'POST',
          headers: authHeaders(),
          body: JSON.stringify({
            date,
            status: student.status,
            studentId: student.id,
            classId: Number(selectedClass),
            teacherId: Number(teacherId),
          }),
        }),
      )

      const responses = await Promise.all(requests)
      const failed = responses.find((response) => !response.ok)

      if (failed) {
        throw new Error('Some attendance records failed to save.')
      }

      setMessage(`Attendance saved for ${students.length} students.`)
    } catch (submitError) {
      setError(submitError.message)
    }
  }

  return (
    <div className="attendance-container role-screen">
      <div className="role-card">
        <h2>Teacher Attendance Entry</h2>
        <div className="role-form-grid">
          <label>
            Teacher ID
            <input
              type="number"
              value={teacherId}
              onChange={(event) => setTeacherId(event.target.value)}
              placeholder="Teacher ID"
            />
          </label>
          <label>
            Class
            <select value={selectedClass} onChange={(event) => handleClassChange(event.target.value)}>
              <option value="">Select a class</option>
              {classes.map((cls) => (
                <option key={cls.id} value={cls.id}>
                  {cls.className} - {cls.section}
                </option>
              ))}
            </select>
          </label>
          <label>
            Date
            <input type="date" value={date} onChange={(event) => setDate(event.target.value)} />
          </label>
        </div>
      </div>

      <div className="student-list role-card">
        {students.map((student) => (
          <div key={student.id} className="student-row">
            <div className="student-info">
              <p className="name">
                {student.name} ({student.rollNo})
              </p>
            </div>
            <div className="actions">
              <button
                className={student.status === 'PRESENT' ? 'btn present active' : 'btn present'}
                onClick={() => updateStatus(student.id, 'PRESENT')}
              >
                ✓ Present
              </button>
              <button
                className={student.status === 'ABSENT' ? 'btn absent active' : 'btn absent'}
                onClick={() => updateStatus(student.id, 'ABSENT')}
              >
                ✕ Absent
              </button>
            </div>
          </div>
        ))}
        {!students.length && <p className="role-meta">Select a class to load students.</p>}
      </div>

      <button className="submit-btn" onClick={handleSubmit} disabled={!students.length}>
        Submit Attendance
      </button>
      {message && <p className="role-msg role-msg--ok">{message}</p>}
      {error && <p className="role-msg role-msg--error">{error}</p>}
    </div>
  )
}

export default AttendanceTeacher
