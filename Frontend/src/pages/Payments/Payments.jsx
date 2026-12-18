import React, { useState, useEffect, useContext, useMemo } from "react";
import { Table, Button, Form, Row, Col, Card, Badge } from "react-bootstrap";
import { UserContext } from "../../context/UserContext";
import Swal from "sweetalert2";

const Payments = () => {
  const { users, payments, addPayment, updatePayment } =
    useContext(UserContext);

  const students = useMemo(
    () => users.filter((u) => u.role === "student"),
    [users]
  );
  const teachers = useMemo(
    () => users.filter((u) => u.role === "teacher"),
    [users]
  );

  const [month, setMonth] = useState(new Date().toISOString().slice(0, 7));
  const [halaqa, setHalaqa] = useState("all");
  const [newPayments, setNewPayments] = useState([]);

  const halaqatList = useMemo(() => {
    const unique = [...new Set(students.map((s) => s.halaqa).filter(Boolean))];
    return ["جميع الحلقات", ...unique];
  }, [students]);

  useEffect(() => {
    const existing = payments.filter((p) => p.month === month);
    const unpaidStudents = students.filter(
      (s) => !existing.some((p) => p.studentId === s.id)
    );

    const generatedPayments = unpaidStudents.map((student) => {
      const teacher = teachers.find((t) => t.halaqat?.includes(student.halaqa));
      return {
        id: `${Date.now()}-${student.id}`,
        studentId: student.id,
        studentName: student.name,
        halaqa: student.halaqa || "غير محدد",
        month,
        amount: 100,
        status: "unpaid",
        paymentDate: "",
        paymentMethod: "",
        receiptNumber: "",
        notes: "",
        teacherName: teacher?.name || "غير محدد",
      };
    });

    const isDifferent =
      generatedPayments.length !== newPayments.length ||
      generatedPayments.some(
        (p, i) => p.studentId !== newPayments[i]?.studentId
      );

    if (isDifferent) {
      setNewPayments(generatedPayments);
    }
  }, [month, students, payments, teachers]);

  const handlePaymentStatusChange = (paymentId, newStatus) => {
    const today =
      newStatus === "paid" ? new Date().toISOString().split("T")[0] : "";

    const update = (p) => ({
      ...p,
      status: newStatus,
      paymentDate: today,
    });

    const inNew = newPayments.find((p) => p.id === paymentId);
    if (inNew) {
      setNewPayments((prev) =>
        prev.map((p) => (p.id === paymentId ? update(p) : p))
      );
    } else {
      const inOld = payments.find((p) => p.id === paymentId);
      if (inOld) {
        updatePayment(update(inOld));
      }
    }
  };

  const handleSavePayments = () => {
    const toSave = newPayments.filter((p) => p.status === "paid");
    toSave.forEach(addPayment);
    setNewPayments([]);
    Swal.fire("تم الحفظ", "تم حفظ المدفوعات بنجاح.", "success");
  };

  const filteredPayments = useMemo(() => {
    return [...payments, ...newPayments].filter(
      (p) => p.month === month && (halaqa === "all" || p.halaqa === halaqa)
    );
  }, [payments, newPayments, month, halaqa]);

  const { totalAmount, adminShare, teachersShare } = useMemo(() => {
    const paid = filteredPayments.filter((p) => p.status === "paid");
    const total = paid.reduce((sum, p) => sum + p.amount, 0);
    return {
      totalAmount: total,
      adminShare: total * 0.3,
      teachersShare: total * 0.7,
    };
  }, [filteredPayments]);

  return (
    <div>
      <h3 className="mb-4">إدارة المدفوعات</h3>

      <Card className="mb-4">
        <Card.Body>
          <Row>
            <Col md={4}>
              <Form.Group>
                <Form.Label>الشهر</Form.Label>
                <Form.Control
                  type="month"
                  value={month}
                  onChange={(e) => setMonth(e.target.value)}
                />
              </Form.Group>
            </Col>
            <Col md={4}>
              <Form.Group>
                <Form.Label>الحلقة</Form.Label>
                <Form.Select
                  value={halaqa}
                  onChange={(e) => setHalaqa(e.target.value)}
                >
                  <option value="all">جميع الحلقات</option>
                  {halaqatList.slice(1).map((h, i) => (
                    <option key={i} value={h}>
                      {h}
                    </option>
                  ))}
                </Form.Select>
              </Form.Group>
            </Col>
            <Col md={4} className="d-flex align-items-end">
              <Button
                variant="success"
                className="w-100"
                onClick={handleSavePayments}
                disabled={
                  newPayments.filter((p) => p.status === "paid").length === 0
                }
              >
                <i className="fas fa-save me-2"></i> حفظ المدفوعات
              </Button>
            </Col>
          </Row>
        </Card.Body>
      </Card>

      <Card className="mb-4">
        <Card.Body>
          <Row>
            <Col md={4}>
              <Card className="text-center">
                <Card.Body>
                  <h5>إجمالي المدفوعات</h5>
                  <h3 className="text-primary">{totalAmount} ر.س</h3>
                </Card.Body>
              </Card>
            </Col>
            <Col md={4}>
              <Card className="text-center">
                <Card.Body>
                  <h5>حصة المدير (30%)</h5>
                  <h3 className="text-success">{adminShare} ر.س</h3>
                </Card.Body>
              </Card>
            </Col>
            <Col md={4}>
              <Card className="text-center">
                <Card.Body>
                  <h5>حصة المعلمين (70%)</h5>
                  <h3 className="text-info">{teachersShare} ر.س</h3>
                </Card.Body>
              </Card>
            </Col>
          </Row>
        </Card.Body>
      </Card>

      <Card>
        <Card.Body>
          <div className="table-responsive">
            <Table striped bordered hover>
              <thead>
                <tr>
                  <th>#</th>
                  <th>الطالب</th>
                  <th>الحلقة</th>
                  <th>المعلم</th>
                  <th>المبلغ</th>
                  <th>الحالة</th>
                  <th>طريقة الدفع</th>
                  <th>تاريخ الدفع</th>
                  <th>الإجراءات</th>
                </tr>
              </thead>
              <tbody>
                {filteredPayments.map((p, index) => (
                  <tr key={p.id}>
                    <td>{index + 1}</td>
                    <td>{p.studentName}</td>
                    <td>{p.halaqa}</td>
                    <td>{p.teacherName}</td>
                    <td>{p.amount} ر.س</td>
                    <td>
                      <Badge bg={p.status === "paid" ? "success" : "danger"}>
                        {p.status === "paid" ? "مدفوع" : "غير مدفوع"}
                      </Badge>
                    </td>
                    <td>{p.paymentMethod || "-"}</td>
                    <td>{p.paymentDate || "-"}</td>
                    <td>
                      <Button
                        variant={
                          p.status === "paid" ? "outline-success" : "success"
                        }
                        size="sm"
                        className="me-2"
                        onClick={() => handlePaymentStatusChange(p.id, "paid")}
                        disabled={p.status === "paid"}
                      >
                        <i className="fas fa-check"></i> دفع
                      </Button>
                      <Button
                        variant={
                          p.status === "unpaid" ? "outline-danger" : "danger"
                        }
                        size="sm"
                        onClick={() =>
                          handlePaymentStatusChange(p.id, "unpaid")
                        }
                        disabled={p.status === "unpaid"}
                      >
                        <i className="fas fa-times"></i> إلغاء
                      </Button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </Table>
          </div>
        </Card.Body>
      </Card>
    </div>
  );
};

export default Payments;
