// src/pages/ParentDashboard.jsx
import React, { useContext } from "react";
import { Card, Row, Col, Badge } from "react-bootstrap";
import { UserContext } from "../../context/UserContext";

const ParentDashboard = () => {
  const { user, users, halaqat } = useContext(UserContext);

  const children = users.filter(
    (u) => u.role === "student" && user.childrenIds?.includes(u.id)
  );

  const teachers = users.filter((u) => u.role === "teacher");

  const getHalaqaName = (id) =>
    halaqat.find((h) => String(h.id) === String(id))?.name || "غير معروفة";

  const getTeacherName = (id) =>
    teachers.find((t) => t.id === Number(id))?.name || "غير معروف";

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

  return (
    <div>
      <h4 className="mb-4">مرحبًا {user.name} 👋</h4>
      <p className="text-muted">أبناؤك المسجلون في النظام:</p>

      <Row>
        {children.map((child) => (
          <Col md={6} lg={4} key={child.id} className="mb-4">
            <Card className="shadow-sm h-100">
              <Card.Body>
                <h5 className="mb-2 text-primary">{child.name}</h5>
                <p className="mb-1">
                  <strong>رقم الهاتف:</strong> {child.phone || "غير متوفر"}
                </p>
                <p className="mb-1">
                  <strong>المستوى:</strong> {levelBadge(child.level)}
                </p>
                <p className="mb-1">
                  <strong>الحلقة:</strong> {getHalaqaName(child.halaqaId)}
                </p>
                <p className="mb-1">
                  <strong>الشيخ:</strong> {getTeacherName(child.teacherId)}
                </p>

                {/* مكان للأزرار المستقبلية */}
                {/* <div className="mt-3 d-flex gap-2">
                  <Button size="sm" variant="outline-success">
                    متابعة الحفظ
                  </Button>
                  <Button size="sm" variant="outline-primary">
                    سجل الحضور
                  </Button>
                </div> */}
              </Card.Body>
            </Card>
          </Col>
        ))}
      </Row>

      {children.length === 0 && (
        <div className="text-muted text-center">
          لا يوجد أبناء مسجلين في حسابك.
        </div>
      )}
    </div>
  );
};

export default ParentDashboard;
