import React, { useState, useContext } from "react";
import { useNavigate } from "react-router-dom";
import { Form, Button, Card, Row, Col, Alert } from "react-bootstrap";
import { UserContext } from "../../context/UserContext";
import Swal from "sweetalert2";

const AddStudent = () => {
  const { addUser, users, halaqat } = useContext(UserContext);
  const navigate = useNavigate();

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
    joinDate: new Date().toISOString().split("T")[0],
    level: "beginner",
    role: "student",
    notes: "",
  });

  const [errors, setErrors] = useState({});

  const teachers = users.filter((user) => user.role === "teacher");
  const availableHalaqat = halaqat.filter(
    (h) => h.teacherId.toString() === formData.teacherId
  );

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
    if (!formData.password) newErrors.password = "كلمة مرور الطالب مطلوبة";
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

    const existingStudent = users.find((u) => u.email === formData.email);
    if (existingStudent) {
      newErrors.email = "هذا البريد الإلكتروني مستخدم من قبل طالب آخر";
    }

    const existingParent = users.find(
      (u) => u.role === "parent" && u.email === formData.parentEmail
    );
    if (existingParent && !formData.parentPassword) {
      newErrors.parentEmail =
        "هذا البريد الإلكتروني مسجل مسبقًا، أدخل كلمة المرور أو اتركه فارغًا";
    }

    return newErrors;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const validationErrors = validate();
    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors);
      return;
    }

    try {
      let parentUser = users.find(
        (u) =>
          u.role === "parent" &&
          u.email === formData.parentEmail.trim() &&
          formData.parentEmail
      );

      if (!parentUser && formData.parentEmail && formData.parentPassword) {
        parentUser = {
          id: Date.now() + 1,
          name: formData.parentName,
          phone: formData.parentPhone,
          email: formData.parentEmail,
          password: formData.parentPassword,
          role: "parent",
          childrenIds: [],
          createdAt: new Date().toISOString(),
        };
        addUser(parentUser);
      }

      const studentId = Date.now();
      const newStudent = {
        ...formData,
        id: studentId,
        createdAt: new Date().toISOString(),
        parentId: parentUser?.id || null,
      };

      addUser(newStudent);

      if (parentUser) {
        parentUser.childrenIds = [...(parentUser.childrenIds || []), studentId];
        addUser(parentUser);
      }

      Swal.fire({
        icon: "success",
        title: "تمت الإضافة بنجاح",
        text: "تم إضافة الطالب بنجاح إلى النظام",
      }).then(() => {
        navigate("/students");
      });
    } catch (error) {
      Swal.fire({
        icon: "error",
        title: "خطأ",
        text: "حدث خطأ أثناء إضافة الطالب",
      });
    }
  };

  return (
    <div>
      <h3 className="mb-4">إضافة طالب جديد</h3>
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
                  <Form.Label>رقم الهاتف *</Form.Label>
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
                  <Form.Label>كلمة المرور *</Form.Label>
                  <Form.Control
                    type="password"
                    name="password"
                    value={formData.password}
                    onChange={handleChange}
                    isInvalid={!!errors.password}
                  />
                  <Form.Control.Feedback type="invalid">
                    {errors.password}
                  </Form.Control.Feedback>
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
                  <Form.Label>رقم هاتف ولي الأمر *</Form.Label>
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
                  <Form.Label>إيميل ولي الأمر</Form.Label>
                  <Form.Control
                    type="email"
                    name="parentEmail"
                    value={formData.parentEmail}
                    onChange={handleChange}
                    isInvalid={!!errors.parentEmail}
                  />
                  <Form.Control.Feedback type="invalid">
                    {errors.parentEmail}
                  </Form.Control.Feedback>
                </Form.Group>
              </Col> */}

              {/* <Col md={6}>
                <Form.Group className="mb-3">
                  <Form.Label>كلمة مرور ولي الأمر</Form.Label>
                  <Form.Control
                    type="password"
                    name="parentPassword"
                    value={formData.parentPassword}
                    onChange={handleChange}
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
                  />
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
                    {teachers.map((teacher) => (
                      <option key={teacher.id} value={teacher.id}>
                        {teacher.name}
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
                    {availableHalaqat.map((halaqa) => (
                      <option key={halaqa.id} value={halaqa.id}>
                        {halaqa.name}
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
              />
            </Form.Group>

            {Object.keys(errors).length > 0 && (
              <Alert variant="danger">
                يوجد أخطاء في بعض الحقول، يرجى مراجعتها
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
                حفظ الطالب
              </Button>
            </div>
          </Form>
        </Card.Body>
      </Card>
    </div>
  );
};

export default AddStudent;
