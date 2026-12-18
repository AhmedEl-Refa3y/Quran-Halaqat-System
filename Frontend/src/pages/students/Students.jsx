import React, { useState, useContext } from "react";
import {
  Table,
  Button,
  Form,
  Row,
  Col,
  Card,
  Badge,
  Modal,
  InputGroup,
} from "react-bootstrap";
import { Link } from "react-router-dom";
import Swal from "sweetalert2";
import { UserContext } from "../../context/UserContext";

const Students = () => {
  const { user, users, deleteUser, halaqat } = useContext(UserContext);
  const [showModal, setShowModal] = useState(false);
  const [selectedHalaqa, setSelectedHalaqa] = useState(null);
  const [selectedStudents, setSelectedStudents] = useState([]);
  const [searchTerm, setSearchTerm] = useState("");

  const teachers = users.filter((u) => u.role === "teacher");
  const allStudents = users.filter((u) => u.role === "student");

  const getTeacherName = (teacherId) => {
    const teacher = teachers.find((t) => t.id === Number(teacherId));
    return teacher ? teacher.name : "غير معروف";
  };

  const levelBadge = (level) => {
    switch (level) {
      case "advanced":
        return <Badge bg="success">متقدم</Badge>;
      case "intermediate":
        return <Badge bg="primary">متوسط</Badge>;
      case "beginner":
      default:
        return (
          <Badge bg="warning" text="dark">
            مبتدئ
          </Badge>
        );
    }
  };

  const handleDelete = (id) => {
    Swal.fire({
      title: "هل أنت متأكد؟",
      text: "لا يمكنك التراجع بعد الحذف!",
      icon: "warning",
      showCancelButton: true,
      confirmButtonText: "نعم، احذف",
      cancelButtonText: "إلغاء",
    }).then((result) => {
      if (result.isConfirmed) {
        deleteUser(id);
        Swal.fire("تم الحذف!", "تم حذف الطالب بنجاح", "success");
      }
    });
  };

  const canEdit = user?.role === "admin";

  const visibleHalaqat =
    user.role === "admin"
      ? halaqat
      : user.role === "teacher"
      ? halaqat.filter((h) => String(h.teacherId) === String(user.id))
      : [];

  const handleShowStudents = (halaqa) => {
    const students = allStudents.filter(
      (s) => String(s.halaqaId) === String(halaqa.id)
    );
    setSelectedHalaqa(halaqa);
    setSelectedStudents(students);
    setSearchTerm("");
    setShowModal(true);
  };

  return (
    <div>
      <h3 className="mb-4 text-center">👨‍🏫 إدارة الطلاب حسب الحلقات</h3>

      {visibleHalaqat.length === 0 ? (
        <Card className="text-center">
          <Card.Body>لا توجد حلقات متاحة للعرض.</Card.Body>
        </Card>
      ) : (
        visibleHalaqat.map((halaqa) => {
          const studentCount = allStudents.filter(
            (s) => String(s.halaqaId) === String(halaqa.id)
          ).length;

          return (
            <Card key={halaqa.id} className="mb-3 shadow-sm border-0">
              <Card.Body className="d-flex flex-column flex-md-row justify-content-between align-items-md-center">
                <div className="mb-2 mb-md-0">
                  <strong>📘 الحلقة:</strong> {halaqa.name}
                  <span className="mx-3" />
                  <strong>👨‍🏫 الشيخ:</strong> {getTeacherName(halaqa.teacherId)}
                  <span className="mx-3" />
                  <strong>👥 عدد الطلاب:</strong> {studentCount}
                </div>
                <div className="d-flex gap-2">
                  <Button
                    variant="outline-primary"
                    onClick={() => handleShowStudents(halaqa)}
                  >
                    عرض الطلاب
                  </Button>
                  {canEdit && (
                    <Button as={Link} to="/students/add" variant="primary">
                      <i className="fas fa-plus me-2"></i> إضافة طالب
                    </Button>
                  )}
                </div>
              </Card.Body>
            </Card>
          );
        })
      )}

      {/* Modal for students */}
      <Modal
        show={showModal}
        onHide={() => setShowModal(false)}
        size="lg"
        centered
      >
        <Modal.Header closeButton>
          <Modal.Title>
            طلاب الحلقة: {selectedHalaqa?.name} -{" "}
            {getTeacherName(selectedHalaqa?.teacherId)}
          </Modal.Title>
        </Modal.Header>
        <Modal.Body>
          {selectedStudents.length === 0 ? (
            <p className="text-muted text-center">
              لا يوجد طلاب في هذه الحلقة.
            </p>
          ) : (
            <>
              <InputGroup className="mb-3">
                <Form.Control
                  type="text"
                  placeholder="🔍 ابحث داخل الحلقة..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                />
              </InputGroup>
              <div className="table-responsive">
                <Table striped bordered hover className="text-center">
                  <thead className="table-light">
                    <tr>
                      <th>#</th>
                      <th>اسم الطالب</th>
                      <th>المستوى</th>
                      <th>اسم ولي الأمر</th>
                      <th>هاتف ولي الأمر</th>
                      {canEdit && <th>الإجراءات</th>}
                    </tr>
                  </thead>
                  <tbody>
                    {selectedStudents
                      .filter((student) =>
                        student.name
                          ?.toLowerCase()
                          .includes(searchTerm.toLowerCase())
                      )
                      .map((student, index) => (
                        <tr key={student.id}>
                          <td>{index + 1}</td>
                          <td>{student.name}</td>
                          <td>{levelBadge(student.level)}</td>
                          <td>{student.parentName || "غير متوفر"}</td>
                          <td>{student.parentPhone || "غير متوفر"}</td>
                          {canEdit && (
                            <td>
                              <Button
                                variant="info"
                                size="sm"
                                as={Link}
                                to={`/students/edit/${student.id}`}
                                className="me-2"
                              >
                                <i className="fas fa-edit"></i>
                              </Button>
                              <Button
                                variant="danger"
                                size="sm"
                                onClick={() => handleDelete(student.id)}
                              >
                                <i className="fas fa-trash"></i>
                              </Button>
                            </td>
                          )}
                        </tr>
                      ))}
                  </tbody>
                </Table>
              </div>
            </>
          )}
        </Modal.Body>
        <Modal.Footer>
          <Button variant="secondary" onClick={() => setShowModal(false)}>
            إغلاق
          </Button>
        </Modal.Footer>
      </Modal>
    </div>
  );
};

export default Students;
