import React, { useState, useContext } from "react";
import {
  Table,
  Button,
  Form,
  Row,
  Col,
  Card,
  Badge,
  Collapse,
  Modal,
} from "react-bootstrap";
import { Link } from "react-router-dom";
import { UserContext } from "../../context/UserContext";
import Swal from "sweetalert2";

const Memorization = () => {
  const { user, users, memorization, deleteMemorization, halaqat } =
    useContext(UserContext);

  const [expandedHalaqas, setExpandedHalaqas] = useState({});
  const [selectedStudent, setSelectedStudent] = useState(null);
  const [showModal, setShowModal] = useState(false);
  const [searchTerms, setSearchTerms] = useState({});

  const allStudents = users.filter((u) => u.role === "student");
  const teachers = users.filter((u) => u.role === "teacher");

  const students =
    user?.role === "parent"
      ? allStudents.filter((s) => user.childrenIds?.includes(s.id))
      : allStudents;

  const getTeacherName = (id) =>
    teachers.find((t) => t.id === Number(id))?.name || "غير معروف";

  const handleDelete = (id) => {
    Swal.fire({
      title: "هل أنت متأكد؟",
      text: "لن تتمكن من استعادة هذا السجل!",
      icon: "warning",
      showCancelButton: true,
      confirmButtonColor: "#3085d6",
      cancelButtonColor: "#d33",
      confirmButtonText: "نعم، احذف!",
      cancelButtonText: "إلغاء",
    }).then((result) => {
      if (result.isConfirmed) {
        deleteMemorization(id);
        Swal.fire("تم الحذف!", "تم حذف السجل بنجاح.", "success");
      }
    });
  };

  const toggleStudents = (halaqaId) => {
    setExpandedHalaqas((prev) => ({
      ...prev,
      [halaqaId]: !prev[halaqaId],
    }));
  };

  const handleShowRecords = (student) => {
    setSelectedStudent(student);
    setShowModal(true);
  };

  const handleCloseModal = () => {
    setSelectedStudent(null);
    setShowModal(false);
  };

  const canEdit = user?.role === "admin" || user?.role === "teacher";

  const visibleHalaqat =
    user?.role === "teacher"
      ? halaqat.filter((h) => String(h.teacherId) === String(user.id))
      : halaqat;

  const getEvaluationBadge = (evalValue) => {
    const map = {
      excellent: { text: "ممتاز", variant: "success" },
      good: { text: "جيد", variant: "primary" },
      average: { text: "متوسط", variant: "warning" },
    };
    const e = map[evalValue] || { text: "غير معروف", variant: "secondary" };
    return <Badge bg={e.variant}>{e.text}</Badge>;
  };

  return (
    <div>
      <h3 className="mb-4 text-center border-bottom pb-2">
        📖 متابعة الحفظ والمراجعة
      </h3>

      {visibleHalaqat.map((halaqa) => {
        const halaqaStudents = students.filter(
          (s) => String(s.halaqaId) === String(halaqa.id)
        );

        const searchTerm = searchTerms[halaqa.id] || "";
        const filteredStudents = halaqaStudents.filter(
          (s) =>
            s.name.includes(searchTerm) ||
            memorization.some(
              (m) => m.studentId === s.id && m.surah.includes(searchTerm)
            )
        );

        return (
          <Card className="mb-4 shadow-lg" key={halaqa.id}>
            <Card.Header className="bg-light fw-bold fs-5 d-flex justify-content-between align-items-center flex-wrap">
              <div className="mb-2 mb-md-0">
                📘 {halaqa.name} | 👨‍🏫 {getTeacherName(halaqa.teacherId)}
              </div>
              <div className="d-flex align-items-center gap-2 flex-wrap">
                <Form.Control
                  type="text"
                  placeholder="🔍 ابحث..."
                  size="sm"
                  value={searchTerm}
                  onChange={(e) =>
                    setSearchTerms({
                      ...searchTerms,
                      [halaqa.id]: e.target.value,
                    })
                  }
                />
                <Button
                  variant="outline-secondary"
                  size="sm"
                  onClick={() => toggleStudents(halaqa.id)}
                >
                  👥 عرض الطلاب
                </Button>
                <Button
                  as={Link}
                  to="/memorization/add"
                  variant="primary"
                  size="sm"
                >
                  <i className="fas fa-plus me-1"></i> تسميع جديد
                </Button>
                <span className="badge bg-info text-dark">
                  👥 {halaqaStudents.length} طالب
                </span>
              </div>
            </Card.Header>

            <Collapse in={expandedHalaqas[halaqa.id]}>
              <div>
                <Card.Body className="bg-light">
                  <h6 className="text-muted mb-3">قائمة الطلاب في الحلقة:</h6>
                  <Table size="sm" bordered hover className="text-center mb-0">
                    <thead className="table-secondary">
                      <tr>
                        <th>#</th>
                        <th>👤 الاسم</th>
                        <th>📄</th>
                      </tr>
                    </thead>
                    <tbody>
                      {filteredStudents.map((s, i) => (
                        <tr key={s.id}>
                          <td>{i + 1}</td>
                          <td>{s.name}</td>
                          <td>
                            <Button
                              variant="outline-info"
                              size="sm"
                              onClick={() => handleShowRecords(s)}
                            >
                              عرض التسميعات
                            </Button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </Table>
                </Card.Body>
              </div>
            </Collapse>
          </Card>
        );
      })}

      {/* Modal: Student Memorization Records */}
      <Modal show={showModal} onHide={handleCloseModal} size="lg" centered>
        <Modal.Header closeButton>
          <Modal.Title>📖 تسميعات الطالب - {selectedStudent?.name}</Modal.Title>
        </Modal.Header>
        <Modal.Body>
          {selectedStudent ? (
            <div className="table-responsive">
              <Table bordered hover className="text-center">
                <thead className="table-light">
                  <tr>
                    <th>#</th>
                    <th>📖 السورة</th>
                    <th>من آية</th>
                    <th>إلى آية</th>
                    <th>📅 التاريخ</th>
                    <th>📊 التقييم</th>
                    <th>📝 ملاحظات</th>
                    {canEdit && <th>⚙️</th>}
                  </tr>
                </thead>
                <tbody>
                  {memorization
                    .filter((m) => m.studentId === selectedStudent.id)
                    .map((item, index) => (
                      <tr key={item.id}>
                        <td>{index + 1}</td>
                        <td>{item.surah}</td>
                        <td>{item.fromAya}</td>
                        <td>{item.toAya}</td>
                        <td>{item.date}</td>
                        <td>{getEvaluationBadge(item.evaluation)}</td>
                        <td>{item.notes}</td>
                        {canEdit && (
                          <td>
                            <Button
                              variant="outline-info"
                              size="sm"
                              as={Link}
                              to={`/memorization/edit/${item.id}`}
                              className="me-2"
                            >
                              <i className="fas fa-edit"></i>
                            </Button>
                            <Button
                              variant="outline-danger"
                              size="sm"
                              onClick={() => handleDelete(item.id)}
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
          ) : (
            <div className="text-muted text-center">لا يوجد بيانات</div>
          )}
        </Modal.Body>
      </Modal>
    </div>
  );
};

export default Memorization;
