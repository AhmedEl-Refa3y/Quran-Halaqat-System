import React, { useState, useContext } from "react";
import { Table, Button, Form, Row, Col, Card, Badge } from "react-bootstrap";
import { Link } from "react-router-dom";
import { UserContext } from "../../context/UserContext";
import Swal from "sweetalert2";

const Teachers = () => {
  const { users, deleteUser } = useContext(UserContext);
  const [searchTerm, setSearchTerm] = useState("");

  const teachers = users.filter((user) => user.role === "teacher");

  const handleDelete = (id) => {
    Swal.fire({
      title: "هل أنت متأكد؟",
      text: "لن تتمكن من استعادة هذا المدرس!",
      icon: "warning",
      showCancelButton: true,
      confirmButtonColor: "#3085d6",
      cancelButtonColor: "#d33",
      confirmButtonText: "نعم، احذف!",
      cancelButtonText: "إلغاء",
    }).then((result) => {
      if (result.isConfirmed) {
        deleteUser(id);
        Swal.fire("تم الحذف!", "تم حذف المدرس بنجاح.", "success");
      }
    });
  };

  const filteredTeachers = teachers.filter(
    (teacher) =>
      teacher.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      (teacher.phone && teacher.phone.includes(searchTerm)) ||
      (teacher.qualifications &&
        teacher.qualifications.toLowerCase().includes(searchTerm.toLowerCase()))
  );

  return (
    <div>
      <h3 className="mb-4">إدارة المدرسين</h3>

      {/* 🔍 البحث وإضافة مدرس */}
      <Card className="mb-4">
        <Card.Body>
          <Row className="align-items-center">
            <Col md={6}>
              <Form.Control
                type="text"
                placeholder="ابحث عن مدرس..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
              />
            </Col>
            <Col md={6} className="text-end">
              <Button as={Link} to="/teachers/add" variant="primary">
                <i className="fas fa-plus me-2"></i> إضافة مدرس جديد
              </Button>
            </Col>
          </Row>
        </Card.Body>
      </Card>

      {/* 📋 جدول المدرسين */}
      <Card>
        <Card.Body>
          <div className="table-responsive">
            <Table striped bordered hover>
              <thead className="table-light">
                <tr>
                  <th>#</th>
                  <th>اسم المدرس</th>
                  <th>رقم الهاتف</th>
                  <th>المؤهلات</th>
                  <th>الحلقات</th>
                  <th>الإجراءات</th>
                </tr>
              </thead>
              <tbody>
                {filteredTeachers.length > 0 ? (
                  filteredTeachers.map((teacher, index) => (
                    <tr key={teacher.id}>
                      <td>{index + 1}</td>
                      <td>{teacher.name}</td>
                      <td>{teacher.phone || "غير متوفر"}</td>
                      <td>{teacher.qualifications || "غير متوفر"}</td>
                      <td>
                        {teacher.halaqat && teacher.halaqat.length > 0 ? (
                          teacher.halaqat.map((h, idx) => (
                            <Badge bg="secondary" className="me-1" key={idx}>
                              {h}
                            </Badge>
                          ))
                        ) : (
                          <span className="text-muted">غير محدد</span>
                        )}
                      </td>
                      <td>
                        <Button
                          variant="info"
                          size="sm"
                          as={Link}
                          to={`/teachers/edit/${teacher.id}`}
                          className="me-2"
                        >
                          <i className="fas fa-edit"></i>
                        </Button>
                        <Button
                          variant="danger"
                          size="sm"
                          onClick={() => handleDelete(teacher.id)}
                        >
                          <i className="fas fa-trash"></i>
                        </Button>
                      </td>
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td colSpan="6" className="text-center text-muted">
                      لا يوجد مدرسين مطابقين لبحثك.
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

export default Teachers;
