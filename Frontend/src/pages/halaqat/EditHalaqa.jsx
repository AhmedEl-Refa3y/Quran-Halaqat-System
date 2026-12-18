import React, { useState, useEffect, useContext } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { Form, Button, Card, Row, Col, Alert, Spinner } from "react-bootstrap";
import Swal from "sweetalert2";
import { UserContext } from "../../context/UserContext";

const EditHalaqa = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { halaqat, users, updateHalaqa } = useContext(UserContext);

  const [formData, setFormData] = useState(null);
  const [errors, setErrors] = useState({});
  const [isLoading, setIsLoading] = useState(true);

  const teachers = users.filter((u) => u.role === "teacher");

  const daysOptions = [
    "السبت",
    "الأحد",
    "الإثنين",
    "الثلاثاء",
    "الأربعاء",
    "الخميس",
    "الجمعة",
  ];

  useEffect(() => {
    const halaqa = halaqat.find((h) => h.id === id);
    if (halaqa) {
      setFormData({ ...halaqa });
    }
    setIsLoading(false);
  }, [id, halaqat]);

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
    if (!formData.days || formData.days.length === 0)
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
      updateHalaqa(id, formData);
      Swal.fire({
        icon: "success",
        title: "تم التحديث",
        text: "تم تعديل الحلقة بنجاح",
      }).then(() => navigate("/halaqat"));
    } catch (error) {
      Swal.fire({ icon: "error", title: "خطأ", text: "حدث خطأ أثناء التعديل" });
    }
  };

  if (isLoading || !formData) {
    return (
      <div
        className="d-flex justify-content-center align-items-center"
        style={{ height: "50vh" }}
      >
        <Spinner animation="border" />
      </div>
    );
  }

  return (
    <div>
      <h3 className="mb-4">تعديل بيانات الحلقة</h3>
      <Card>
        <Card.Body>
          <Form onSubmit={handleSubmit}>
            <Row>
              <Col md={6}>
                <Form.Group className="mb-3" controlId="name">
                  <Form.Label>
                    اسم الحلقة <span className="text-danger">*</span>
                  </Form.Label>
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
                <Form.Group className="mb-3" controlId="teacherId">
                  <Form.Label>
                    المدرس <span className="text-danger">*</span>
                  </Form.Label>
                  <Form.Select
                    name="teacherId"
                    value={formData.teacherId}
                    onChange={handleChange}
                    isInvalid={!!errors.teacherId}
                  >
                    <option value="">اختر المدرس</option>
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
            </Row>

            <Row>
              <Col md={6}>
                <Form.Group className="mb-3" controlId="time">
                  <Form.Label>
                    وقت الحلقة <span className="text-danger">*</span>
                  </Form.Label>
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
                <Form.Group className="mb-3" controlId="days">
                  <Form.Label>
                    أيام الحلقة <span className="text-danger">*</span>
                  </Form.Label>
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
                <Form.Group className="mb-3" controlId="location">
                  <Form.Label>
                    مكان الحلقة <span className="text-danger">*</span>
                  </Form.Label>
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
                <Form.Group className="mb-3" controlId="status">
                  <Form.Label>الحالة</Form.Label>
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
                <Form.Group className="mb-3" controlId="maxStudents">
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

            <Form.Group className="mb-3" controlId="notes">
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
                variant="outline-secondary"
                className="me-2"
                onClick={() => navigate("/halaqat")}
              >
                <i className="fas fa-times me-2"></i> إلغاء
              </Button>
              <Button variant="primary" type="submit">
                <i className="fas fa-save me-2"></i> حفظ التعديلات
              </Button>
            </div>
          </Form>
        </Card.Body>
      </Card>
    </div>
  );
};

export default EditHalaqa;
