import React from "react";

const StudentRow = ({ student, updateStatus }) => {
  return (
    <div className="student-row">
      <div className="student-info">
        <div>
          <p className="name">{student.name}</p>
        </div>
      </div>

      <div className="actions">
        <button
          className={
            student.status === "Present"
              ? "btn present active"
              : "btn present"
          }
          onClick={() => updateStatus(student.id, "Present")}
        >
          ✓ Present
        </button>

        <button
          className={
            student.status === "Absent"
              ? "btn absent active"
              : "btn absent"
          }
          onClick={() => updateStatus(student.id, "Absent")}
        >
          ✕ Absent
        </button>
      </div>
    </div>
  );
};

export default StudentRow;