import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom'
import Login from './Components/Login'
import Layout from './Components/Layout'
import { checkUser } from './helpers'
import './layout.css'
import Exams from './Components/Exams'
import Marks from './Components/Marks'
import Announcements from './Components/Announcements'
import Attendance from './Components/Attendance'
import Homework from './Components/Homework'
import AttendanceTeacher from './Components/AttendanceTeacher'

function App() {
  const user = checkUser()

  return (
    <BrowserRouter>
      <Routes>
        <Route path="/login" element={user !== null ? <Navigate to="/attendance" replace /> : <Login />} />
        <Route path="/" element={<Layout />}>
          <Route index element={<Navigate to="/attendance" replace />} />
          <Route path="attendance" element={user?.role === 'PARENT' ? <Attendance /> : <AttendanceTeacher />} />
          <Route path="homework" element={<Homework />} />
          <Route path="exams" element={<Exams />} />
          <Route path="marks" element={<Marks />} />
          <Route path="announcements" element={<Announcements />} />
        </Route>
        <Route path="*" element={<Navigate to={user !== null ? '/attendance' : '/login'} replace />} />
      </Routes>
    </BrowserRouter>
  )
}

export default App
