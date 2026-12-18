import React, { useState, useEffect, useContext, useMemo } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { Form, Button, Card, Row, Col, Alert, Spinner } from "react-bootstrap";
import { UserContext } from "../../context/UserContext";
import Swal from "sweetalert2";

const EditStudent = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { users, halaqat, updateUser } = useContext(UserContext);

  const [formData, setFormData] = useState({
    name: "",
    birthDate: "",
    phone: "",
    email: "",
    password: "",
    parentName: "",
    parentPhone: "",
    // parentEmail: "",
    // parentPassword: "",
    address: "",
    teacherId: "",
    halaqaId: "",
    joinDate: "",
    level: "beginner",
    notes: "",
  });

  const [errors, setErrors] = useState({});
  const [isLoading, setIsLoading] = useState(true);

  const teachers = users.filter((u) => u.role === "teacher");

  const availableHalaqat = useMemo(() => {
    if (!formData.teacherId) return [];
    return halaqat.filter((h) => String(h.teacherId) === formData.teacherId);
  }, [formData.teacherId, halaqat]);

  useEffect(() => {
    const student = users.find(
      (u) => u.id === parseInt(id) && u.role === "student"
    );
    if (student) {
      setFormData({
        ...student,
        teacherId: student.teacherId?.toString() || "",
        halaqaId: student.halaqaId?.toString() || "",
        password: "",
        parentPassword: "",
      });
    }
    setIsLoading(false);
  }, [id, users]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    if (name === "teacherId") {
      setFormData({ ...formData, teacherId: value, halaqaId: "" });
    } else {
      setFormData({ ...formData, [name]: value });
    }
  };

  const validate = () => {
    const newErrors = {};
    if (!formData.name) newErrors.name = "اسم الطالب مطلوب";
    if (!formData.birthDate) newErrors.birthDate = "تاريخ الميلاد مطلوب";
    if (!formData.phone) newErrors.phone = "رقم الهاتف مطلوب";
    if (!formData.email) newErrors.email = "إيميل الطالب مطلوب";
    if (!formData.parentName) newErrors.parentName = "اسم ولي الأمر مطلوب";
    if (!formData.parentPhone) newErrors.parentPhone = "هاتف ولي الأمر مطلوب";
    if (!formData.teacherId) newErrors.teacherId = "الشيخ مطلوب";
    if (!formData.halaqaId) newErrors.halaqaId = "الحلقة مطلوبة";

    const phoneRegex = /^0\d{10}$/;
    if (formData.phone && !phoneRegex.test(formData.phone)) {
      newErrors.phone = "يجب أن يبدأ رقم الهاتف بـ 0 ويتكون من 11 رقمًا";
    }
    if (formData.parentPhone && !phoneRegex.test(formData.parentPhone)) {
      newErrors.parentPhone = "يجب أن يبدأ رقم الهاتف بـ 0 ويتكون من 11 رقمًا";
    }

    const duplicateEmailUser = users.find(
      (u) => u.email === formData.email && u.id !== parseInt(id)
    );
    if (duplicateEmailUser) {
      newErrors.email = "البريد الإلكتروني مستخدم من قبل مستخدم آخر.";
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

    try {
      const updatedData = {
        ...formData,
        teacherId: parseInt(formData.teacherId),
        halaqaId: parseInt(formData.halaqaId),
      };

      // حذف كلمة المرور إذا تُركت فارغة
      if (!formData.password) delete updatedData.password;
      if (!formData.parentPassword) delete updatedData.parentPassword;

      updateUser(parseInt(id), updatedData);

      Swal.fire({
        icon: "success",
        title: "تم الحفظ",
        text: "تم تعديل بيانات الطالب بنجاح",
      }).then(() => {
        navigate("/students");
      });
    } catch (error) {
      Swal.fire({
        icon: "error",
        title: "خطأ",
        text: "حدث خطأ أثناء تعديل بيانات الطالب",
      });
    }
  };

  if (isLoading) {
    return (
      <div
        className="d-flex justify-content-center align-items-center"
        style={{ height: "50vh" }}
      >
        <Spinner animation="border" variant="primary" />
        <span className="ms-3">جارٍ تحميل بيانات الطالب...</span>
      </div>
    );
  }

  return (
    <div>
      <h3 className="mb-4">تعديل بيانات الطالب</h3>
      <Card>
        <Card.Body>
          <Form onSubmit={handleSubmit}>
            <Row>
              <Col md={6}>
                <Form.Group className="mb-3">
                  <Form.Label>اسم الطالب *</Form.Label>
                  <Form.Control
                    type="text"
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
                  <Form.Label>تاريخ الميلاد *</Form.Label>
                  <Form.Control
                    type="date"
                    name="birthDate"
                    value={formData.birthDate}
                    onChange={handleChange}
                    isInvalid={!!errors.birthDate}
                  />
                  <Form.Control.Feedback type="invalid">
                    {errors.birthDate}
                  </Form.Control.Feedback>
                </Form.Group>
              </Col>
            </Row>

            <Row>
              <Col md={6}>
                <Form.Group className="mb-3">
                  <Form.Label>اختر الشيخ *</Form.Label>
                  <Form.Select
                    name="teacherId"
                    value={formData.teacherId}
                    onChange={handleChange}
                    isInvalid={!!errors.teacherId}
                  >
                    <option value="">اختر الشيخ</option>
                    {teachers.map((t) => (
                      <option key={t.id} value={t.id}>
                        {t.name}
                      </option>
                    ))}
                  </Form.Select>
                  <Form.Control.Feedback type="invalid">
                    {errors.teacherId}
                  </Form.Control.Feedback>
                </Form.Group>
              </Col>

              <Col md={6}>
                <Form.Group className="mb-3">
                  <Form.Label>اختر الحلقة *</Form.Label>
                  <Form.Select
                    name="halaqaId"
                    value={formData.halaqaId}
                    onChange={handleChange}
                    isInvalid={!!errors.halaqaId}
                    disabled={!formData.teacherId}
                  >
                    <option value="">اختر الحلقة</option>
                    {availableHalaqat.map((h) => (
                      <option key={h.id} value={h.id}>
                        {h.name}
                      </option>
                    ))}
                  </Form.Select>
                  <Form.Control.Feedback type="invalid">
                    {errors.halaqaId}
                  </Form.Control.Feedback>
                </Form.Group>
              </Col>
            </Row>

            <Row>
              <Col md={6}>
                <Form.Group className="mb-3">
                  <Form.Label>هاتف الطالب *</Form.Label>
                  <Form.Control
                    type="tel"
                    name="phone"
                    value={formData.phone}
                    onChange={handleChange}
                    isInvalid={!!errors.phone}
                  />
                  <Form.Control.Feedback type="invalid">
                    {errors.phone}
                  </Form.Control.Feedback>
                </Form.Group>
              </Col>

              <Col md={6}>
                <Form.Group className="mb-3">
                  <Form.Label>إيميل الطالب *</Form.Label>
                  <Form.Control
                    type="email"
                    name="email"
                    value={formData.email}
                    onChange={handleChange}
                    isInvalid={!!errors.email}
                  />
                  <Form.Control.Feedback type="invalid">
                    {errors.email}
                  </Form.Control.Feedback>
                </Form.Group>
              </Col>
            </Row>

            <Row>
              <Col md={6}>
                <Form.Group className="mb-3">
                  <Form.Label>كلمة المرور (اختياري)</Form.Label>
                  <Form.Control
                    type="password"
                    name="password"
                    value={formData.password}
                    onChange={handleChange}
                    placeholder="اتركها إذا لا تريد تغييرها"
                  />
                </Form.Group>
              </Col>

              <Col md={6}>
                <Form.Group className="mb-3">
                  <Form.Label>اسم ولي الأمر *</Form.Label>
                  <Form.Control
                    type="text"
                    name="parentName"
                    value={formData.parentName}
                    onChange={handleChange}
                    isInvalid={!!errors.parentName}
                  />
                  <Form.Control.Feedback type="invalid">
                    {errors.parentName}
                  </Form.Control.Feedback>
                </Form.Group>
              </Col>
            </Row>

            <Row>
              <Col md={6}>
                <Form.Group className="mb-3">
                  <Form.Label>هاتف ولي الأمر *</Form.Label>
                  <Form.Control
                    type="tel"
                    name="parentPhone"
                    value={formData.parentPhone}
                    onChange={handleChange}
                    isInvalid={!!errors.parentPhone}
                  />
                  <Form.Control.Feedback type="invalid">
                    {errors.parentPhone}
                  </Form.Control.Feedback>
                </Form.Group>
              </Col>

              {/* <Col md={6}>
                <Form.Group className="mb-3">
                  <Form.Label>إيميل ولي الأمر (اختياري)</Form.Label>
                  <Form.Control
                    type="email"
                    name="parentEmail"
                    value={formData.parentEmail}
                    onChange={handleChange}
                    placeholder="اختياري"
                  />
                </Form.Group>
              </Col> */}

              {/* <Col md={6}>
                <Form.Group className="mb-3">
                  <Form.Label>كلمة مرور ولي الأمر (اختياري)</Form.Label>
                  <Form.Control
                    type="password"
                    name="parentPassword"
                    value={formData.parentPassword}
                    onChange={handleChange}
                    placeholder="اتركها إذا لا تريد تغييرها"
                  />
                </Form.Group>
              </Col> */}

              <Col md={6}>
                <Form.Group className="mb-3">
                  <Form.Label>العنوان</Form.Label>
                  <Form.Control
                    type="text"
                    name="address"
                    value={formData.address}
                    onChange={handleChange}
                    placeholder="مثال: القاهرة، مصر"
                  />
                </Form.Group>
              </Col>
            </Row>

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
                  <Form.Label>المستوى</Form.Label>
                  <Form.Select
                    name="level"
                    value={formData.level}
                    onChange={handleChange}
                  >
                    <option value="beginner">مبتدئ</option>
                    <option value="intermediate">متوسط</option>
                    <option value="advanced">متقدم</option>
                  </Form.Select>
                </Form.Group>
              </Col>
            </Row>

            <Form.Group className="mb-3">
              <Form.Label>ملاحظات</Form.Label>
              <Form.Control
                as="textarea"
                name="notes"
                rows={3}
                value={formData.notes}
                onChange={handleChange}
                placeholder="أي ملاحظات إضافية"
              />
            </Form.Group>

            {Object.keys(errors).length > 0 && (
              <Alert variant="danger">
                يرجى مراجعة الحقول التي تحتوي على أخطاء.
              </Alert>
            )}

            <div className="d-flex justify-content-end">
              <Button
                variant="secondary"
                className="me-2"
                onClick={() => navigate("/students")}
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

export default EditStudent;
