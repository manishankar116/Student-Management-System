import React, { useEffect, useState } from "react";
import "../Styles/attendanceTeacher.css";
import StudentRow from "./StudentRow";
import axios from "axios";
import { checkUser } from "../helpers";

const initialStudents = [
  { id: 1, name: "Aryan Sharma", class: "9th Grade", status: "Present" },
  { id: 2, name: "Neha Kapoor", class: "9th Grade", status: "Present" },
  { id: 3, name: "Manish Verma", class: "5th Grade", status: "Absent" },
  { id: 4, name: "Priya Singh", class: "5th Grade", status: "Present" },
];


const AttendanceTeacher = () => {
    const [students, setStudents] = useState(initialStudents);
    const [classes, setClasses] = useState();
    const [date, setDate] = useState("");
    const [selectedClass, setSelectedClass] = useState(0);

    const fetchClasses = () => {
    axios.get('http://localhost:8080/api/teacher/classes', {
        headers: {
            Authorization: `Bearer ${checkUser()?.token || ''}`,
        },
    })
    .then(response => {
        setClasses(response.data); 
    })
    .catch(error => {
        console.error('Error fetching attendance data:', error);
    });
}

    useEffect(() => {
        fetchClasses();
    }, [])

    const updateStatus = (id, status) => {
    const updated = students.map((s) =>
      s.id === id ? { ...s, status } : s
    );
    setStudents(updated);
  };

  const handleSubmit = () => {
    if(selectedClass == 0 || date == ""){
        window.alert('Please select class and date')
    }
    
  }

  return (
    <div className="attendance-container">
      <h2>Mark Attendance</h2>

      {/* Filters */}
      <div className="filters">
        <div>
          <label>Class</label>
            <select value={selectedClass} onChange={(e) => setSelectedClass(e.target.value)}>
                <option value="">Select a class</option>
                {classes?.map((cls, index) => (
                    <option key={index} value={cls.id}>
                        {cls.className}
                    </option>
                ))}
            </select>
        </div>

        <div>
          <label>Date</label>
            <input
                type="date"
                value={date}
                onChange={(e) => setDate(e.target.value)}
            />
        </div>
      </div>

      {/* Tabs */}
      <div className="tabs">
        <button className="active">All Students</button>
        <button>Absent</button>
      </div>

      {/* Student List */}
      <div className="student-list">
        {students.map((student) => (
          <StudentRow
            key={student.id}
            student={student}
            updateStatus={updateStatus}
          />
        ))}
      </div>

      {/* Submit */}
      <button className="submit-btn" onClick={handleSubmit}>
        Submit Attendance
      </button>
    </div>
  );
};

export default AttendanceTeacher;