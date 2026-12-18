// ✅ StudentPayments.jsx - ملف الطالب
import React, { useContext, useState, useEffect } from "react";
import { Table, Button, Alert, Card, Form, Row, Col } from "react-bootstrap";
import { UserContext } from "../../context/UserContext";
import Swal from "sweetalert2";

const StudentPayments = () => {
  const { user, payments, addPayment } = useContext(UserContext);
  const [studentPayments, setStudentPayments] = useState([]);
  const [amount, setAmount] = useState(100);
  const [paymentMethod, setPaymentMethod] = useState("cash");

  useEffect(() => {
    if (user) {
      const myPayments = payments.filter((p) => p.studentId === user.id);
      setStudentPayments(myPayments);
    }
  }, [user, payments]);

  const handlePay = () => {
    const newPayment = {
      id: `${Date.now()}-${user.id}`,
      studentId: user.id,
      studentName: user.name,
      halaqa: user.halaqa || "غير محدد",
      teacherName: "غير محدد",
      teacherId: null,
      month: new Date().toISOString().slice(0, 7),
      amount: amount,
      status: "paid",
      paymentDate: new Date().toISOString().split("T")[0],
      paymentMethod,
      receiptNumber: "",
      notes: "",
    };

    addPayment(newPayment);
    Swal.fire("تم الدفع", "تم تسجيل الدفع بنجاح", "success");
    setStudentPayments((prev) => [...prev, newPayment]);
  };

  if (!user) return null;

  return (
    <div>
      <h3 className="mb-4">مدفوعات الطالب</h3>

      <Card className="mb-4">
        <Card.Body>
          <Form>
            <Row>
              <Col md={4}>
                <Form.Group>
                  <Form.Label>المبلغ</Form.Label>
                  <Form.Control
                    type="number"
                    value={amount}
                    onChange={(e) => setAmount(Number(e.target.value))}
                  />
                </Form.Group>
              </Col>
              <Col md={4}>
                <Form.Group>
                  <Form.Label>طريقة الدفع</Form.Label>
                  <Form.Select
                    value={paymentMethod}
                    onChange={(e) => setPaymentMethod(e.target.value)}
                  >
                    <option value="cash">نقدًا</option>
                    <option value="bank">تحويل بنكي</option>
                    <option value="online">دفع إلكتروني</option>
                  </Form.Select>
                </Form.Group>
              </Col>
              <Col md={4} className="d-flex align-items-end">
                <Button variant="success" className="w-100" onClick={handlePay}>
                  <i className="fas fa-check me-2"></i> دفع الآن
                </Button>
              </Col>
            </Row>
          </Form>
        </Card.Body>
      </Card>

      {studentPayments.length === 0 ? (
        <Alert variant="info">لا توجد مدفوعات حتى الآن.</Alert>
      ) : (
        <Card>
          <Card.Body>
            <h5 className="mb-3">سجل المدفوعات</h5>
            <Table striped bordered hover responsive>
              <thead>
                <tr>
                  <th>الشهر</th>
                  <th>الحلقة</th>
                  <th>المبلغ</th>
                  <th>الحالة</th>
                  <th>تاريخ الدفع</th>
                  <th>طريقة الدفع</th>
                </tr>
              </thead>
              <tbody>
                {studentPayments.map((p) => (
                  <tr key={p.id}>
                    <td>{p.month}</td>
                    <td>{p.halaqa}</td>
                    <td>{p.amount} ر.س</td>
                    <td>
                      {p.status === "paid" ? (
                        <span className="text-success">مدفوع</span>
                      ) : (
                        <span className="text-danger">غير مدفوع</span>
                      )}
                    </td>
                    <td>{p.paymentDate || "-"}</td>
                    <td>{p.paymentMethod || "-"}</td>
                  </tr>
                ))}
              </tbody>
            </Table>
          </Card.Body>
        </Card>
      )}
    </div>
  );
};

export default StudentPayments;
