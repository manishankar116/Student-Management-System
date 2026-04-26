import React, { use, useEffect } from 'react'
import { ArcElement, Chart, Legend, Tooltip } from 'chart.js';
import { Doughnut } from 'react-chartjs-2';
import '../Styles/Attendance.css';
import { caluclateAttendancePercentage, centerTextPlugin, checkUser, formatDate } from '../helpers';
import axios from 'axios';
;

const Attendance = () => {
  Chart.register(ArcElement, Tooltip, Legend, centerTextPlugin);

  const [attendanceData, setAttendanceData] = React.useState(null);

  const fetchAttendanceData = async () => {
    axios.get('http://localhost:8080/api/parent/1/child-overview', {
        headers: {
        Authorization: `Bearer ${checkUser()?.token || ''}`,
      },
    })
      .then(response => {
        setAttendanceData(response.data.attendance);
        
      })
      .catch(error => {
        console.error('Error fetching attendance data:', error);
      });
  }

  useEffect(() => {
    fetchAttendanceData();
  }, []);

  const data = {
    labels: [
      'Present',
      'Absent',
    ],
    datasets: [{
      label: 'Attendance',
      data: [caluclateAttendancePercentage(attendanceData)?.presentDays, caluclateAttendancePercentage(attendanceData)?.absentDays],
      backgroundColor: [
        'rgb(32, 201, 86)',
        'rgb(197, 21, 21)',

      ],
      hoverOffset: 4,
      
    }]
  };

  const options = {
    plugins: {
      legend: {
        display: false, // 👈 hides legend
      },
    },
    responsive: true,
    cutout: "60%", 
  };

  return (
    <div className="container">
      {/* Overall Attendance */}
      <div className="card">
        <h3>Overall Attendance</h3>
        <div className="overall-section">         
            <div style={{width : "150px", height : "150px"}}>
              <Doughnut data={data} options={options}/>
            </div>
            
          {/* Stats */}
          <div className="stats">
            <div className="present-box">Present - {caluclateAttendancePercentage(attendanceData)?.presentDays}</div>
            <div className="absent-box">Absent - {caluclateAttendancePercentage(attendanceData)?.absentDays}</div>
          </div>
        </div>
      </div>

      {/* Recent Attendance */}
      <div className="card">
        <h3>Recent Attendance</h3>
        <div className="list">
          {attendanceData?.map((item, index) => (
            <div key={index} className="list-item">
              <span>{formatDate(item.date)}</span>
              <span
                className={
                  item.status === "PRESENT" ? "present" : "absent"
                }
              >
                {item.status === "PRESENT" ? "✔" : "✖"} {item.status}
              </span>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}

export default Attendance