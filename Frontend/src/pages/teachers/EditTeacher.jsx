import React, { useState, useEffect, useContext } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { Form, Button, Card, Row, Col, Alert, Spinner } from "react-bootstrap";
import Swal from "sweetalert2";
import { UserContext } from "../../context/UserContext";

const EditTeacher = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { users, updateUser } = useContext(UserContext);

  const [formData, setFormData] = useState({
    name: "",
    phone: "",
    email: "",
    password: "",
    qualifications: "",
    specialization: "",
    joinDate: "",
    halaqat: [],
    notes: "",
    role: "teacher",
  });

  const [errors, setErrors] = useState({});
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const teacher = users.find(
      (user) => user.id.toString() === id && user.role === "teacher"
    );

    if (!teacher) {
      Swal.fire({
        icon: "error",
        title: "غير موجود",
        text: "لم يتم العثور على هذا المدرس",
      }).then(() => navigate("/teachers"));
    } else {
      setFormData({ ...teacher, password: "" }); // نعيد تعيين كلمة المرور لفراغ
    }

    setIsLoading(false);
  }, [id, users, navigate]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
    if (errors[name]) {
      setErrors((prev) => ({ ...prev, [name]: null }));
    }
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
    if (!formData.qualifications) newErrors.qualifications = "المؤهلات مطلوبة";

    const phoneRegex = /^0\d{10}$/;
    if (formData.phone && !phoneRegex.test(formData.phone)) {
      newErrors.phone = "يجب أن يبدأ رقم الهاتف بـ 0 ويتكون من 11 رقماً";
    }

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (formData.email && !emailRegex.test(formData.email)) {
      newErrors.email = "البريد الإلكتروني غير صالح";
    }

    if (formData.password && formData.password.length < 6) {
      newErrors.password = "كلمة المرور يجب أن تكون على الأقل 6 أحرف";
    }

    return newErrors;
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    const validationErrors = validate();

    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors);
      const firstErrorField = document.getElementsByName(
        Object.keys(validationErrors)[0]
      )[0];
      if (firstErrorField) {
        firstErrorField.scrollIntoView({
          behavior: "smooth",
          block: "center",
        });
      }
      return;
    }

    const updatedData = {
      ...formData,
      updatedAt: new Date().toISOString(),
    };

    // لا نرسل كلمة المرور إن لم تتغير
    if (!updatedData.password) {
      delete updatedData.password;
    }

    updateUser(formData.id, updatedData);

    Swal.fire({
      icon: "success",
      title: "تم التعديل",
      text: "تم تعديل بيانات المدرس بنجاح",
    }).then(() => navigate("/teachers"));
  };

  if (isLoading) {
    return (
      <div
        className="d-flex justify-content-center align-items-center"
        style={{ height: "50vh" }}
      >
        <Spinner animation="border" variant="primary" />
      </div>
    );
  }

  return (
    <div>
      <h3 className="mb-4">تعديل بيانات المدرس</h3>

      <Card>
        <Card.Body>
          <Form onSubmit={handleSubmit}>
            {/* الاسم والهاتف */}
            <Row>
              <Col md={6}>
                <Form.Group className="mb-3">
                  <Form.Label>
                    اسم المدرس الكامل <span className="text-danger">*</span>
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
                  <Form.Label>البريد الإلكتروني</Form.Label>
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
                  <Form.Label>كلمة المرور الجديدة (اختياري)</Form.Label>
                  <Form.Control
                    name="password"
                    type="password"
                    value={formData.password}
                    onChange={handleChange}
                    isInvalid={!!errors.password}
                    placeholder="اتركه فارغاً إن لم ترغب في تغييره"
                  />
                  <Form.Control.Feedback type="invalid">
                    {errors.password}
                  </Form.Control.Feedback>
                </Form.Group>
              </Col>
            </Row>

            {/* التخصص والتاريخ */}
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
                  <Form.Label>التخصص</Form.Label>
                  <Form.Control
                    name="specialization"
                    value={formData.specialization}
                    onChange={handleChange}
                  />
                </Form.Group>
              </Col>
            </Row>

            {/* المؤهلات والحلقات */}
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
              />
              <Form.Control.Feedback type="invalid">
                {errors.qualifications}
              </Form.Control.Feedback>
            </Form.Group>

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

            {/* ملاحظات */}
            <Form.Group className="mb-3">
              <Form.Label>ملاحظات</Form.Label>
              <Form.Control
                as="textarea"
                rows={3}
                name="notes"
                value={formData.notes}
                onChange={handleChange}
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
                حفظ التعديلات
              </Button>
            </div>
          </Form>
        </Card.Body>
      </Card>
    </div>
  );
};

export default EditTeacher;
