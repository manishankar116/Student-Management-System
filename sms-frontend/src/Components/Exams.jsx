import { useEffect, useState } from 'react'
import { API_BASE_URL, authHeaders, checkUser, formatDate, getStoredNumericValue, setStoredNumericValue } from '../helpers'
import '../Styles/roleScreens.css'

const Exams = () => {
  const user = checkUser()
  const isTeacher = user?.role === 'TEACHER'
  const [parentId, setParentId] = useState(getStoredNumericValue('parentId'))
  const [examList, setExamList] = useState([])
  const [message, setMessage] = useState('')
  const [error, setError] = useState('')
  const [form, setForm] = useState({ examName: '', examDate: '', schoolId: '', classId: '', subjectId: '', studentId: '', teacherId: getStoredNumericValue('teacherId') })

  const loadParentExams = async () => {
    if (!parentId) return
    try {
      const response = await fetch(`${API_BASE_URL}/api/parent/${parentId}/child-overview`, { headers: authHeaders() })
      if (!response.ok) throw new Error('Unable to fetch exam data.')
      const data = await response.json()
      setExamList(data.exams ?? [])
    } catch (fetchError) { setError(fetchError.message) }
  }

  useEffect(() => { if (!isTeacher && parentId) loadParentExams() }, [])

  const handleSubmit = async (event) => {
    event.preventDefault(); setMessage(''); setError('')
    try {
      const response = await fetch(`${API_BASE_URL}/api/teacher/exams`, { method: 'POST', headers: authHeaders(), body: JSON.stringify({ ...form, schoolId: Number(form.schoolId), classId: Number(form.classId), subjectId: Number(form.subjectId), studentId: Number(form.studentId), teacherId: Number(form.teacherId) }) })
      if (!response.ok) throw new Error('Failed to create exam.')
      const data = await response.json(); setExamList((prev) => [data, ...prev]); setStoredNumericValue('teacherId', form.teacherId); setMessage('Exam created successfully.')
    } catch (submitError) { setError(submitError.message) }
  }

  return (
    <div className="role-screen">
      {isTeacher ? (
        <form className="role-card" onSubmit={handleSubmit}>
          <h2>Create Exam</h2>
          <div className="role-form-grid">
            <label>Exam Name<input value={form.examName} onChange={(e) => setForm({ ...form, examName: e.target.value })} required /></label>
            <label>Exam Date<input type="date" value={form.examDate} onChange={(e) => setForm({ ...form, examDate: e.target.value })} required /></label>
            <label>School ID<input type="number" value={form.schoolId} onChange={(e) => setForm({ ...form, schoolId: e.target.value })} required /></label>
            <label>Class ID<input type="number" value={form.classId} onChange={(e) => setForm({ ...form, classId: e.target.value })} required /></label>
            <label>Subject ID<input type="number" value={form.subjectId} onChange={(e) => setForm({ ...form, subjectId: e.target.value })} required /></label>
            <label>Student ID<input type="number" value={form.studentId} onChange={(e) => setForm({ ...form, studentId: e.target.value })} required /></label>
            <label>Teacher ID<input type="number" value={form.teacherId} onChange={(e) => setForm({ ...form, teacherId: e.target.value })} required /></label>
          </div>
          <button className="role-btn" type="submit">Create Exam</button>
          {message && <p className="role-msg role-msg--ok">{message}</p>}
          {error && <p className="role-msg role-msg--error">{error}</p>}
        </form>
      ) : (
        <div className="role-card"><h2>Exams</h2><div className="role-form-grid"><label>Parent ID<input type="number" value={parentId} onChange={(e) => setParentId(e.target.value)} /></label></div><button className="role-btn" type="button" onClick={() => { setStoredNumericValue('parentId', parentId); loadParentExams() }}>Load Exams</button>{error && <p className="role-msg role-msg--error">{error}</p>}</div>
      )}

      <div className="role-card">
        <table className="role-table"><thead><tr><th>Id</th><th>Name</th><th>Date</th><th>School</th><th>Class</th><th>Subject</th><th>Student</th><th>Teacher</th></tr></thead>
          <tbody>{examList.map((item) => <tr key={item.id}><td>{item.id}</td><td>{item.examName}</td><td>{formatDate(item.examDate)}</td><td>{item.schoolId}</td><td>{item.className || item.classId}</td><td>{item.subjectName || item.subjectId}</td><td>{item.studentName || item.studentId}</td><td>{item.teacherName || form.teacherId}</td></tr>)}</tbody></table>
      </div>
    </div>
  )
}

export default Exams
