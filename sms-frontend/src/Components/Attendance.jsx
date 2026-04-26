import { useEffect, useMemo, useState } from 'react'
import { ArcElement, Chart, Legend, Tooltip } from 'chart.js'
import { Doughnut } from 'react-chartjs-2'
import '../Styles/attendance.css'
import '../Styles/roleScreens.css'
import {
  API_BASE_URL,
  authHeaders,
  caluclateAttendancePercentage,
  centerTextPlugin,
  formatDate,
  getRequiredIdFromStorage,
} from '../helpers'

Chart.register(ArcElement, Tooltip, Legend, centerTextPlugin)

const Attendance = () => {
  const [attendanceData, setAttendanceData] = useState([])
  const [error, setError] = useState('')
  const [isLoading, setIsLoading] = useState(false)

  const fetchAttendanceData = async () => {
    setIsLoading(true)
    setError('')

    try {
      const parentId = getRequiredIdFromStorage('parentId', 'Parent ID')
      const response = await fetch(`${API_BASE_URL}/api/parent/${parentId}/child-overview`, {
        headers: authHeaders(),
      })

      if (!response.ok) {
        throw new Error('Unable to fetch attendance records.')
      }

      const data = await response.json()
      setAttendanceData(data.attendance ?? [])
    } catch (fetchError) {
      setError(fetchError.message)
      setAttendanceData([])
    } finally {
      setIsLoading(false)
    }
  }

  useEffect(() => {
    fetchAttendanceData()
  }, [])

  const attendanceSummary = useMemo(
    () => caluclateAttendancePercentage(attendanceData),
    [attendanceData],
  )

  const data = {
    labels: ['Present', 'Absent'],
    datasets: [
      {
        label: 'Attendance',
        data: [attendanceSummary.presentDays, attendanceSummary.absentDays],
        backgroundColor: ['rgb(32, 201, 86)', 'rgb(197, 21, 21)'],
        hoverOffset: 4,
      },
    ],
  }

  return (
    <div className="role-screen">
      <div className="role-card">
        <h3>Attendance Snapshot</h3>
        <p className="role-meta">Parent ID is auto-read from localStorage.</p>
        <button type="button" className="role-btn" onClick={fetchAttendanceData} disabled={isLoading}>
          {isLoading ? 'Loading...' : 'Refresh'}
        </button>
        {error && <p className="role-msg role-msg--error">{error}</p>}
      </div>

      <div className="container">
        <div className="card">
          <h3>Overall Attendance</h3>
          <div className="overall-section">
            <div style={{ width: '150px', height: '150px' }}>
              <Doughnut data={data} options={{ plugins: { legend: { display: false } }, responsive: true, cutout: '60%' }} />
            </div>
            <div className="stats">
              <div className="present-box">Present - {attendanceSummary.presentDays}</div>
              <div className="absent-box">Absent - {attendanceSummary.absentDays}</div>
            </div>
          </div>
        </div>

        <div className="card">
          <h3>Recent Attendance</h3>
          <div className="list">
            {attendanceData.map((item) => (
              <div key={item.id} className="list-item">
                <span>{formatDate(item.date)}</span>
                <span className={item.status === 'PRESENT' ? 'present' : 'absent'}>
                  {item.status === 'PRESENT' ? '✔' : '✖'} {item.status}
                </span>
              </div>
            ))}
            {!attendanceData.length && <p className="role-meta">No attendance records found.</p>}
          </div>
        </div>
      </div>
    </div>
  )
}

export default Attendance
