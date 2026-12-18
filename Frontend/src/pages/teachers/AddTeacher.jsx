import React, { useState, useContext } from "react";
import { useNavigate } from "react-router-dom";
import { Form, Button, Card, Row, Col, Alert } from "react-bootstrap";
import { UserContext } from "../../context/UserContext";
import Swal from "sweetalert2";

const AddTeacher = () => {
  const { addUser } = useContext(UserContext);
  const navigate = useNavigate();

  const [formData, setFormData] = useState({
    name: "",
    phone: "",
    email: "",
    password: "",
    qualifications: "",
    specialization: "",
    joinDate: new Date().toISOString().split("T")[0],
    halaqat: [],
    role: "teacher",
    notes: "",
  });

  const [errors, setErrors] = useState({});

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleMultiSelect = (e) => {
    const selected = Array.from(e.target.selectedOptions).map(
      (option) => option.value
    );
    setFormData((prev) => ({ ...prev, [e.target.name]: selected }));
  };

  const validate = () => {
    const newErrors = {};
    if (!formData.name) newErrors.name = "اسم المدرس مطلوب";
    if (!formData.phone) newErrors.phone = "رقم الهاتف مطلوب";
    if (!formData.email) newErrors.email = "البريد الإلكتروني مطلوب";
    if (!formData.password) newErrors.password = "كلمة المرور مطلوبة";
    if (!formData.qualifications) newErrors.qualifications = "المؤهلات مطلوبة";

    const phoneRegex = /^0\d{10}$/;
    if (formData.phone && !phoneRegex.test(formData.phone)) {
      newErrors.phone = "يجب أن يبدأ رقم الهاتف بـ 0 ويتكون من 11 رقماً";
    }

    return newErrors;
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    const validationErrors = validate();

    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors);
      return;
    }

    const newTeacher = {
      ...formData,
      id: Date.now(),
      createdAt: new Date().toISOString(),
    };

    addUser(newTeacher);

    Swal.fire({
      icon: "success",
      title: "تمت الإضافة بنجاح",
      text: "تم إضافة المدرس بنجاح إلى النظام",
      confirmButtonText: "حسناً",
    }).then(() => navigate("/teachers"));
  };

  return (
    <div>
      <h3 className="mb-4">إضافة مدرس جديد</h3>

      <Card>
        <Card.Body>
          <Form onSubmit={handleSubmit}>
            {/* الاسم والهاتف */}
            <Row>
              <Col md={6}>
                <Form.Group className="mb-3">
                  <Form.Label>
                    الاسم الكامل <span className="text-danger">*</span>
                  </Form.Label>
                  <Form.Control
                    name="name"
                    value={formData.name}
                    onChange={handleChange}
                    isInvalid={!!errors.name}
                  />
                  <Form.Control.Feedback type="invalid">
                    {errors.name}
                  </Form.Control.Feedback>
                </Form.Group>
              </Col>

              <Col md={6}>
                <Form.Group className="mb-3">
                  <Form.Label>
                    رقم الهاتف <span className="text-danger">*</span>
                  </Form.Label>
                  <Form.Control
                    name="phone"
                    value={formData.phone}
                    onChange={handleChange}
                    isInvalid={!!errors.phone}
                    placeholder="مثال: 01012345678"
                  />
                  <Form.Control.Feedback type="invalid">
                    {errors.phone}
                  </Form.Control.Feedback>
                </Form.Group>
              </Col>
            </Row>

            {/* الإيميل وكلمة المرور */}
            <Row>
              <Col md={6}>
                <Form.Group className="mb-3">
                  <Form.Label>
                    البريد الإلكتروني <span className="text-danger">*</span>
                  </Form.Label>
                  <Form.Control
                    name="email"
                    type="email"
                    value={formData.email}
                    onChange={handleChange}
                    isInvalid={!!errors.email}
                  />
                  <Form.Control.Feedback type="invalid">
                    {errors.email}
                  </Form.Control.Feedback>
                </Form.Group>
              </Col>

              <Col md={6}>
                <Form.Group className="mb-3">
                  <Form.Label>
                    كلمة المرور <span className="text-danger">*</span>
                  </Form.Label>
                  <Form.Control
                    name="password"
                    type="password"
                    value={formData.password}
                    onChange={handleChange}
                    isInvalid={!!errors.password}
                  />
                  <Form.Control.Feedback type="invalid">
                    {errors.password}
                  </Form.Control.Feedback>
                </Form.Group>
              </Col>
            </Row>

            {/* المؤهلات والتخصص */}
            <Row>
              <Col md={6}>
                <Form.Group className="mb-3">
                  <Form.Label>
                    المؤهلات <span className="text-danger">*</span>
                  </Form.Label>
                  <Form.Control
                    as="textarea"
                    rows={2}
                    name="qualifications"
                    value={formData.qualifications}
                    onChange={handleChange}
                    isInvalid={!!errors.qualifications}
                    placeholder="مثال: إجازة في القراءات، حفظ كامل"
                  />
                  <Form.Control.Feedback type="invalid">
                    {errors.qualifications}
                  </Form.Control.Feedback>
                </Form.Group>
              </Col>

              <Col md={6}>
                <Form.Group className="mb-3">
                  <Form.Label>التخصص</Form.Label>
                  <Form.Control
                    name="specialization"
                    value={formData.specialization}
                    onChange={handleChange}
                    placeholder="مثال: التجويد، الفقه"
                  />
                </Form.Group>
              </Col>
            </Row>

            {/* التاريخ والحلقات */}
            <Row>
              <Col md={6}>
                <Form.Group className="mb-3">
                  <Form.Label>تاريخ الانضمام</Form.Label>
                  <Form.Control
                    type="date"
                    name="joinDate"
                    value={formData.joinDate}
                    onChange={handleChange}
                  />
                </Form.Group>
              </Col>

              <Col md={6}>
                <Form.Group className="mb-3">
                  <Form.Label>الحلقات المسؤول عنها</Form.Label>
                  <Form.Control
                    as="select"
                    name="halaqat"
                    multiple
                    value={formData.halaqat}
                    onChange={handleMultiSelect}
                  >
                    <option value="حلقة الفجر">حلقة الفجر</option>
                    <option value="حلقة الظهر">حلقة الظهر</option>
                    <option value="حلقة العصر">حلقة العصر</option>
                    <option value="حلقة المغرب">حلقة المغرب</option>
                    <option value="حلقة العشاء">حلقة العشاء</option>
                  </Form.Control>
                  <Form.Text className="text-muted">
                    اضغط مع زر Ctrl أو Cmd لاختيار أكثر من حلقة
                  </Form.Text>
                </Form.Group>
              </Col>
            </Row>

            {/* ملاحظات */}
            <Form.Group className="mb-3">
              <Form.Label>ملاحظات</Form.Label>
              <Form.Control
                as="textarea"
                name="notes"
                rows={3}
                value={formData.notes}
                onChange={handleChange}
                placeholder="أي ملاحظات إضافية عن المدرس"
              />
            </Form.Group>

            {/* رسالة خطأ عامة */}
            {Object.keys(errors).length > 0 && (
              <Alert variant="danger">يرجى مراجعة الحقول المطلوبة</Alert>
            )}

            {/* الأزرار */}
            <div className="d-flex justify-content-end">
              <Button
                variant="secondary"
                className="me-2"
                onClick={() => navigate("/teachers")}
              >
                إلغاء
              </Button>
              <Button variant="primary" type="submit">
                حفظ المدرس
              </Button>
            </div>
          </Form>
        </Card.Body>
      </Card>
    </div>
  );
};

export default AddTeacher;
