import React, { useState, useContext } from "react";
import { Card, Button, Modal, Form, Table, Row, Col } from "react-bootstrap";
import { UserContext } from "../../context/UserContext";

const Attendance = () => {
  const { user, users, halaqat, attendance, addAttendance, updateAttendance } =
    useContext(UserContext);

  const students = users.filter((u) => u.role === "student");
  const teachers = users.filter((u) => u.role === "teacher");

  const [selectedHalaqa, setSelectedHalaqa] = useState(null);
  const [showRecordModal, setShowRecordModal] = useState(false);
  const [showAttendanceModal, setShowAttendanceModal] = useState(false);
  const [selectedDate, setSelectedDate] = useState(
    new Date().toISOString().split("T")[0]
  );
  const [markedPresent, setMarkedPresent] = useState([]);
  const [searchTerm, setSearchTerm] = useState("");

  const handleOpenAttendance = (halaqa) => {
    setSelectedHalaqa(halaqa);
    setMarkedPresent([]);
    setSearchTerm("");
    setShowAttendanceModal(true);
  };

  const handleOpenRecords = (halaqa) => {
    setSelectedHalaqa(halaqa);
    setShowRecordModal(true);
  };

  const handleSaveAttendance = () => {
    const halaqaStudents = students.filter(
      (s) => String(s.halaqaId) === String(selectedHalaqa.id)
    );

    halaqaStudents.forEach((student) => {
      const status = markedPresent.includes(student.id) ? "present" : "absent";
      const existing = attendance.find(
        (a) => a.studentId === student.id && a.date === selectedDate
      );
      if (existing) {
        updateAttendance(existing.id, { status });
      } else {
        addAttendance({
          id: Date.now(),
          studentId: student.id,
          name: student.name,
          halaqaId: selectedHalaqa.id,
          status,
          date: selectedDate,
        });
      }
    });

    setShowAttendanceModal(false);
  };

  const handleCancelDay = () => {
    const halaqaStudents = students.filter(
      (s) => String(s.halaqaId) === String(selectedHalaqa.id)
    );

    halaqaStudents.forEach((student) => {
      const existing = attendance.find(
        (a) => a.studentId === student.id && a.date === selectedDate
      );
      if (existing) {
        updateAttendance(existing.id, { status: "canceled" });
      } else {
        addAttendance({
          id: Date.now(),
          studentId: student.id,
          name: student.name,
          halaqaId: selectedHalaqa.id,
          status: "canceled",
          date: selectedDate,
        });
      }
    });

    setShowAttendanceModal(false);
  };

  const getTeacherName = (id) =>
    teachers.find((t) => t.id === Number(id))?.name || "غير معروف";

  const getHalaqaDays = (halaqa) => halaqa.days?.join("، ") || "غير محددة";

  const getDatesForHalaqa = (halaqaId) => {
    return [
      ...new Set(
        attendance
          .filter(
            (a) =>
              String(a.halaqaId) === String(halaqaId) && a.status !== "canceled"
          )
          .map((a) => a.date)
      ),
    ].sort();
  };

  const getStatus = (studentId, date) => {
    const record = attendance.find(
      (a) => a.studentId === studentId && a.date === date
    );
    if (!record) return "❌";
    return record.status === "present"
      ? "✅"
      : record.status === "absent"
      ? "❌"
      : "❎"; // canceled
  };

  return (
    <div>
      <h3 className="mb-4">📚 الحلقات وسجل الحضور</h3>
      {halaqat
        .filter(
          (h) =>
            user.role !== "teacher" || String(h.teacherId) === String(user.id)
        )
        .map((halaqa) => {
          const halaqaStudents = students.filter(
            (s) => String(s.halaqaId) === String(halaqa.id)
          );
          return (
            <Card key={halaqa.id} className="mb-3 shadow-sm">
              <Card.Body>
                <Row>
                  <Col md={8}>
                    <strong>الحلقة:</strong> {halaqa.name} <br />
                    <strong>الشيخ:</strong> {getTeacherName(halaqa.teacherId)}{" "}
                    <br />
                    <strong>عدد الطلاب:</strong> {halaqaStudents.length} <br />
                    <strong>أيام الحلقة:</strong> {getHalaqaDays(halaqa)}
                  </Col>
                  <Col md={4} className="d-flex flex-column gap-2">
                    <Button
                      onClick={() => handleOpenAttendance(halaqa)}
                      variant="success"
                    >
                      ✅ تسجيل الحضور
                    </Button>
                    <Button
                      onClick={() => handleOpenRecords(halaqa)}
                      variant="info"
                    >
                      📅 عرض السجل
                    </Button>
                  </Col>
                </Row>
              </Card.Body>
            </Card>
          );
        })}

      {/* Modal: Attendance Marking */}
      <Modal
        show={showAttendanceModal}
        onHide={() => setShowAttendanceModal(false)}
        centered
        size="lg"
      >
        <Modal.Header closeButton>
          <Modal.Title>تسجيل الحضور - {selectedHalaqa?.name}</Modal.Title>
        </Modal.Header>
        <Modal.Body>
          <Form.Group className="mb-3">
            <Form.Label>📅 التاريخ</Form.Label>
            <Form.Control
              type="date"
              value={selectedDate}
              onChange={(e) => setSelectedDate(e.target.value)}
            />
          </Form.Group>
          <Form.Group className="mb-3">
            <Form.Control
              type="text"
              placeholder="🔍 ابحث عن طالب..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </Form.Group>
          <Table striped bordered className="text-center">
            <thead>
              <tr>
                <th>#</th>
                <th>الاسم</th>
                <th>حاضر؟</th>
              </tr>
            </thead>
            <tbody>
              {students
                .filter(
                  (s) =>
                    String(s.halaqaId) === String(selectedHalaqa?.id) &&
                    s.name.toLowerCase().includes(searchTerm.toLowerCase())
                )
                .map((student, index) => (
                  <tr key={student.id}>
                    <td>{index + 1}</td>
                    <td>{student.name}</td>
                    <td>
                      <Form.Check
                        type="checkbox"
                        checked={markedPresent.includes(student.id)}
                        onChange={(e) => {
                          setMarkedPresent((prev) =>
                            e.target.checked
                              ? [...prev, student.id]
                              : prev.filter((id) => id !== student.id)
                          );
                        }}
                      />
                    </td>
                  </tr>
                ))}
            </tbody>
          </Table>
        </Modal.Body>
        <Modal.Footer className="justify-content-between">
          <Button variant="danger" onClick={handleCancelDay}>
            ❎ إلغاء اليوم
          </Button>
          <div>
            <Button
              variant="secondary"
              onClick={() => setShowAttendanceModal(false)}
              className="me-2"
            >
              إغلاق
            </Button>
            <Button variant="primary" onClick={handleSaveAttendance}>
              حفظ الحضور
            </Button>
          </div>
        </Modal.Footer>
      </Modal>

      {/* Modal: Attendance Record */}
      <Modal
        show={showRecordModal}
        onHide={() => setShowRecordModal(false)}
        centered
        size="lg"
      >
        <Modal.Header closeButton>
          <Modal.Title>السجل - {selectedHalaqa?.name}</Modal.Title>
        </Modal.Header>
        <Modal.Body>
          <div className="table-responsive">
            <Table striped bordered hover className="text-center">
              <thead>
                <tr>
                  <th>الطالب</th>
                  {getDatesForHalaqa(selectedHalaqa?.id).map((d) => (
                    <th key={d}>{d}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {students
                  .filter(
                    (s) => String(s.halaqaId) === String(selectedHalaqa?.id)
                  )
                  .map((student) => (
                    <tr key={student.id}>
                      <td>{student.name}</td>
                      {getDatesForHalaqa(selectedHalaqa?.id).map((d) => (
                        <td key={d}>{getStatus(student.id, d)}</td>
                      ))}
                    </tr>
                  ))}
              </tbody>
            </Table>
          </div>
        </Modal.Body>
      </Modal>
    </div>
  );
};

export default Attendance;
