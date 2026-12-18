import React, { useState, useContext } from "react";
import { useNavigate } from "react-router-dom";
import { Form, Button, Card, Row, Col, Alert } from "react-bootstrap";
import Swal from "sweetalert2";
import { UserContext } from "../../context/UserContext";

const AddHalaqa = () => {
  const navigate = useNavigate();
  const { users, addHalaqa, updateUser } = useContext(UserContext);
  const teachers = users.filter((u) => u.role === "teacher");

  const [formData, setFormData] = useState({
    name: "",
    teacherId: "",
    time: "",
    days: [],
    location: "",
    status: "active",
    maxStudents: 20,
    notes: "",
  });
  const [errors, setErrors] = useState({});

  const daysOptions = [
    "السبت",
    "الأحد",
    "الإثنين",
    "الثلاثاء",
    "الأربعاء",
    "الخميس",
    "الجمعة",
  ];

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData({ ...formData, [name]: value });
    if (errors[name]) setErrors({ ...errors, [name]: null });
  };

  const handleMultiSelect = (e) => {
    const selectedValues = Array.from(e.target.selectedOptions, (o) => o.value);
    setFormData({ ...formData, [e.target.name]: selectedValues });
  };

  const validate = () => {
    const newErrors = {};
    if (!formData.name) newErrors.name = "اسم الحلقة مطلوب";
    if (!formData.teacherId) newErrors.teacherId = "المدرس مطلوب";
    if (!formData.time) newErrors.time = "وقت الحلقة مطلوب";
    if (formData.days.length === 0)
      newErrors.days = "يجب اختيار يوم واحد على الأقل";
    if (!formData.location) newErrors.location = "مكان الحلقة مطلوب";
    return newErrors;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const validationErrors = validate();
    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors);
      document
        .getElementsByName(Object.keys(validationErrors)[0])[0]
        ?.scrollIntoView({ behavior: "smooth", block: "center" });
      return;
    }

    try {
      const newHalaqa = {
        ...formData,
        id: Date.now().toString(),
      };

      // Add halaqa to system
      addHalaqa(newHalaqa);

      // Attach halaqa to selected teacher
      const teacher = users.find(
        (t) => t.id.toString() === formData.teacherId.toString()
      );
      if (teacher) {
        const updatedHalaqat = teacher.halaqat
          ? [...teacher.halaqat, newHalaqa.name]
          : [newHalaqa.name];

        updateUser(teacher.id, { ...teacher, halaqat: updatedHalaqat });
      }

      Swal.fire({
        icon: "success",
        title: "تمت الإضافة بنجاح",
        text: "تمت إضافة الحلقة إلى النظام",
      }).then(() => navigate("/halaqat"));
    } catch (error) {
      Swal.fire({
        icon: "error",
        title: "خطأ",
        text: "حدث خطأ أثناء إضافة الحلقة",
      });
    }
  };

  return (
    <div>
      <h3 className="mb-4">إضافة حلقة جديدة</h3>
      <Card>
        <Card.Body>
          <Form onSubmit={handleSubmit}>
            <Row>
              <Col md={6}>
                <Form.Group className="mb-3">
                  <Form.Label>اسم الحلقة *</Form.Label>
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
                  <Form.Label>المدرس *</Form.Label>
                  <Form.Select
                    name="teacherId"
                    value={formData.teacherId}
                    onChange={handleChange}
                    isInvalid={!!errors.teacherId}
                  >
                    <option value="">اختر المدرس</option>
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
            </Row>

            <Row>
              <Col md={6}>
                <Form.Group className="mb-3">
                  <Form.Label>وقت الحلقة *</Form.Label>
                  <Form.Control
                    type="time"
                    name="time"
                    value={formData.time}
                    onChange={handleChange}
                    isInvalid={!!errors.time}
                  />
                  <Form.Control.Feedback type="invalid">
                    {errors.time}
                  </Form.Control.Feedback>
                </Form.Group>
              </Col>
              <Col md={6}>
                <Form.Group className="mb-3">
                  <Form.Label>أيام الحلقة *</Form.Label>
                  <Form.Control
                    as="select"
                    name="days"
                    multiple
                    value={formData.days}
                    onChange={handleMultiSelect}
                    isInvalid={!!errors.days}
                  >
                    {daysOptions.map((day, index) => (
                      <option key={index} value={day}>
                        {day}
                      </option>
                    ))}
                  </Form.Control>
                  <Form.Control.Feedback type="invalid">
                    {errors.days}
                  </Form.Control.Feedback>
                </Form.Group>
              </Col>
            </Row>

            <Row>
              <Col md={6}>
                <Form.Group className="mb-3">
                  <Form.Label>مكان الحلقة *</Form.Label>
                  <Form.Control
                    type="text"
                    name="location"
                    value={formData.location}
                    onChange={handleChange}
                    isInvalid={!!errors.location}
                  />
                  <Form.Control.Feedback type="invalid">
                    {errors.location}
                  </Form.Control.Feedback>
                </Form.Group>
              </Col>
              <Col md={6}>
                <Form.Group className="mb-3">
                  <Form.Label>حالة الحلقة</Form.Label>
                  <Form.Select
                    name="status"
                    value={formData.status}
                    onChange={handleChange}
                  >
                    <option value="active">نشطة</option>
                    <option value="inactive">غير نشطة</option>
                  </Form.Select>
                </Form.Group>
              </Col>
            </Row>

            <Row>
              <Col md={6}>
                <Form.Group className="mb-3">
                  <Form.Label>الحد الأقصى للطلاب</Form.Label>
                  <Form.Control
                    type="number"
                    name="maxStudents"
                    value={formData.maxStudents}
                    onChange={handleChange}
                    min="1"
                  />
                </Form.Group>
              </Col>
            </Row>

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

            {Object.keys(errors).length > 0 && (
              <Alert variant="danger">
                يوجد أخطاء في بعض الحقول، يرجى مراجعتها
              </Alert>
            )}

            <div className="d-flex justify-content-end">
              <Button
                variant="outline-secondary"
                className="me-2"
                onClick={() => navigate("/halaqat")}
              >
                <i className="fas fa-times me-2"></i> إلغاء
              </Button>
              <Button variant="primary" type="submit">
                <i className="fas fa-save me-2"></i> حفظ الحلقة
              </Button>
            </div>
          </Form>
        </Card.Body>
      </Card>
    </div>
  );
};

export default AddHalaqa;
