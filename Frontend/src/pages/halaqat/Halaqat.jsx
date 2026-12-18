import React, { useState, useContext } from "react";
import { Table, Button, Form, Row, Col, Card, Badge } from "react-bootstrap";
import { Link } from "react-router-dom";
import Swal from "sweetalert2";
import { UserContext } from "../../context/UserContext";

const Halaqat = () => {
  const { user, halaqat, users, deleteHalaqa, updateHalaqa } =
    useContext(UserContext);
  const [searchTerm, setSearchTerm] = useState("");

  const teachers = users.filter((u) => u.role === "teacher");
  const students = users.filter((u) => u.role === "student");

  const isAdmin = user?.role === "admin";
  const isTeacher = user?.role === "teacher";

  // فلترة الحلقات بحسب المستخدم الحالي
  const visibleHalaqat = isTeacher
    ? halaqat.filter((h) => String(h.teacherId) === String(user.id))
    : halaqat;

  const getTeacherName = (teacherId) => {
    const teacher = teachers.find((t) => String(t.id) === String(teacherId));
    return teacher?.name || "غير معين";
  };

  const handleDelete = (id) => {
    Swal.fire({
      title: "هل أنت متأكد؟",
      text: "لن تتمكن من استعادة هذه الحلقة!",
      icon: "warning",
      showCancelButton: true,
      confirmButtonColor: "#3085d6",
      cancelButtonColor: "#d33",
      confirmButtonText: "نعم، احذف!",
      cancelButtonText: "إلغاء",
    }).then((result) => {
      if (result.isConfirmed) {
        deleteHalaqa(id);
        Swal.fire("تم الحذف!", "تم حذف الحلقة بنجاح.", "success");
      }
    });
  };

  const toggleStatus = (id) => {
    const halaqa = halaqat.find((h) => h.id === id);
    if (halaqa) {
      const updatedHalaqa = {
        ...halaqa,
        status: halaqa.status === "active" ? "inactive" : "active",
      };
      updateHalaqa(id, updatedHalaqa);
    }
  };

  const filteredHalaqat = visibleHalaqat.filter((halaqa) => {
    const teacherName = getTeacherName(halaqa.teacherId);
    return (
      halaqa.name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      teacherName?.toLowerCase().includes(searchTerm.toLowerCase())
    );
  });

  return (
    <div>
      <h3 className="mb-4">إدارة الحلقات</h3>

      <Card className="mb-4">
        <Card.Body>
          <Row className="align-items-center">
            <Col md={6}>
              <Form.Group>
                <Form.Control
                  type="text"
                  placeholder="ابحث عن حلقة أو مدرس..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                />
              </Form.Group>
            </Col>
            {isAdmin && (
              <Col md={6} className="text-end">
                <Button as={Link} to="/halaqat/add" variant="primary">
                  <i className="fas fa-plus me-2"></i> إضافة حلقة جديدة
                </Button>
              </Col>
            )}
          </Row>
        </Card.Body>
      </Card>

      <Card>
        <Card.Body>
          <div className="table-responsive">
            <Table striped bordered hover className="text-center">
              <thead>
                <tr>
                  <th>#</th>
                  <th>اسم الحلقة</th>
                  <th>المدرس</th>
                  <th>الوقت</th>
                  <th>الأيام</th>
                  <th>عدد الطلاب</th>
                  <th>الحالة</th>
                  {isAdmin && <th>الإجراءات</th>}
                </tr>
              </thead>
              <tbody>
                {filteredHalaqat.length > 0 ? (
                  filteredHalaqat.map((halaqa, index) => {
                    const studentsCount = students.filter(
                      (s) => String(s.halaqaId) === String(halaqa.id)
                    ).length;

                    return (
                      <tr key={halaqa.id}>
                        <td>{index + 1}</td>
                        <td>{halaqa.name}</td>
                        <td>{getTeacherName(halaqa.teacherId)}</td>
                        <td>{halaqa.time || "غير محدد"}</td>
                        <td>{halaqa.days?.join(" - ") || "غير محددة"}</td>
                        <td>{studentsCount}</td>
                        <td>
                          <Badge
                            bg={
                              halaqa.status === "active" ? "success" : "danger"
                            }
                          >
                            {halaqa.status === "active" ? "نشطة" : "غير نشطة"}
                          </Badge>
                        </td>
                        {isAdmin && (
                          <td>
                            <Button
                              variant={
                                halaqa.status === "active"
                                  ? "warning"
                                  : "success"
                              }
                              size="sm"
                              onClick={() => toggleStatus(halaqa.id)}
                              className="me-2"
                            >
                              <i
                                className={`fas fa-${
                                  halaqa.status === "active" ? "pause" : "play"
                                }`}
                              ></i>
                            </Button>
                            <Button
                              variant="info"
                              size="sm"
                              as={Link}
                              to={`/halaqat/edit/${halaqa.id}`}
                              className="me-2"
                            >
                              <i className="fas fa-edit"></i>
                            </Button>
                            <Button
                              variant="danger"
                              size="sm"
                              onClick={() => handleDelete(halaqa.id)}
                            >
                              <i className="fas fa-trash"></i>
                            </Button>
                          </td>
                        )}
                      </tr>
                    );
                  })
                ) : (
                  <tr>
                    <td
                      colSpan={isAdmin ? 8 : 7}
                      className="text-muted text-center"
                    >
                      لا توجد حلقات مطابقة لنتيجة البحث.
                    </td>
                  </tr>
                )}
              </tbody>
            </Table>
          </div>
        </Card.Body>
      </Card>
    </div>
  );
};

export default Halaqat;
