import { useEffect, useState } from 'react'
import { API_BASE_URL, authHeaders, checkUser, formatDate, getStoredNumericValue, setStoredNumericValue } from '../helpers'
import '../Styles/roleScreens.css'

const Marks = () => {
  const user = checkUser()
  const isTeacher = user?.role === 'TEACHER'
  const [parentId, setParentId] = useState(getStoredNumericValue('parentId'))
  const [marksList, setMarksList] = useState([])
  const [error, setError] = useState('')
  const [message, setMessage] = useState('')
  const [form, setForm] = useState({ marks: '', maxMarks: '', studentId: '', examId: '', teacherId: getStoredNumericValue('teacherId'), status: 'PASS', grade: 'A' })

  const loadParentMarks = async () => {
    if (!parentId) return
    try {
      const response = await fetch(`${API_BASE_URL}/api/parent/${parentId}/child-overview`, { headers: authHeaders() })
      if (!response.ok) throw new Error('Unable to fetch marks data.')
      const data = await response.json()
      setMarksList(data.marks ?? [])
    } catch (fetchError) { setError(fetchError.message) }
  }

  useEffect(() => { if (!isTeacher && parentId) loadParentMarks() }, [])

  const handleSubmit = async (event) => {
    event.preventDefault(); setError(''); setMessage('')
    try {
      const response = await fetch(`${API_BASE_URL}/api/teacher/marks`, { method: 'POST', headers: authHeaders(), body: JSON.stringify({ ...form, marks: Number(form.marks), maxMarks: Number(form.maxMarks), studentId: Number(form.studentId), examId: Number(form.examId), teacherId: Number(form.teacherId) }) })
      if (!response.ok) throw new Error('Failed to create marks record.')
      const data = await response.json(); setMarksList((prev) => [data, ...prev]); setStoredNumericValue('teacherId', form.teacherId); setMessage('Marks saved successfully.')
    } catch (submitError) { setError(submitError.message) }
  }

  return (
    <div className="role-screen">
      {isTeacher ? (
        <form className="role-card" onSubmit={handleSubmit}>
          <h2>Add Marks</h2>
          <div className="role-form-grid">
            <label>Marks<input type="number" value={form.marks} onChange={(e) => setForm({ ...form, marks: e.target.value })} required /></label>
            <label>Max Marks<input type="number" value={form.maxMarks} onChange={(e) => setForm({ ...form, maxMarks: e.target.value })} required /></label>
            <label>Student ID<input type="number" value={form.studentId} onChange={(e) => setForm({ ...form, studentId: e.target.value })} required /></label>
            <label>Exam ID<input type="number" value={form.examId} onChange={(e) => setForm({ ...form, examId: e.target.value })} required /></label>
            <label>Teacher ID<input type="number" value={form.teacherId} onChange={(e) => setForm({ ...form, teacherId: e.target.value })} required /></label>
            <label>Status<select value={form.status} onChange={(e) => setForm({ ...form, status: e.target.value })}><option value="PASS">PASS</option><option value="FAIL">FAIL</option></select></label>
            <label>Grade<select value={form.grade} onChange={(e) => setForm({ ...form, grade: e.target.value })}><option value="A">A</option><option value="B">B</option><option value="C">C</option><option value="D">D</option><option value="E">E</option><option value="F">F</option><option value="G">G</option></select></label>
          </div>
          <button className="role-btn" type="submit">Save Marks</button>
          {message && <p className="role-msg role-msg--ok">{message}</p>}
          {error && <p className="role-msg role-msg--error">{error}</p>}
        </form>
      ) : (
        <div className="role-card"><h2>Marks</h2><div className="role-form-grid"><label>Parent ID<input type="number" value={parentId} onChange={(e) => setParentId(e.target.value)} /></label></div><button className="role-btn" onClick={() => { setStoredNumericValue('parentId', parentId); loadParentMarks() }} type="button">Load Marks</button>{error && <p className="role-msg role-msg--error">{error}</p>}</div>
      )}

      <div className="role-card">
        <table className="role-table"><thead><tr><th>Id</th><th>Marks</th><th>Max</th><th>Student</th><th>Exam</th><th>Subject</th><th>Teacher</th><th>Status</th><th>Grade</th><th>Exam Date</th></tr></thead>
          <tbody>{marksList.map((item) => <tr key={item.id}><td>{item.id}</td><td>{item.marks}</td><td>{item.maxMarks}</td><td>{item.studentName || item.studentId}</td><td>{item.examName || item.examId}</td><td>{item.subjectName || item.subjectId}</td><td>{item.teacherName || item.teacherId}</td><td>{item.status}</td><td>{item.grade}</td><td>{formatDate(item.examDate)}</td></tr>)}</tbody></table>
      </div>
    </div>
  )
}

export default Marks
