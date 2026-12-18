import React, { useState, useEffect, useContext } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { Form, Button, Card, Row, Col, Alert, Spinner } from "react-bootstrap";
import Swal from "sweetalert2";
import { UserContext } from "../../context/UserContext";

const EditMemorization = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { users, memorization, updateMemorization, halaqat } =
    useContext(UserContext);

  const [formData, setFormData] = useState(null);
  const [errors, setErrors] = useState({});
  const [isLoading, setIsLoading] = useState(true);
  const [surahs, setSurahs] = useState([]);

  const students = users.filter((user) => user.role === "student");

  const getHalaqaDetails = (student) => {
    const halaqaId = student?.halaqaId || student?.halaqa;
    const halaqa = halaqat.find((h) => String(h.id) === String(halaqaId));
    const teacher = users.find(
      (u) => String(u.id) === String(halaqa?.teacherId)
    );
    return halaqa
      ? `${halaqa.name} - ${teacher ? ` ${teacher.name}` : "غير معروف"}`
      : "غير محددة";
  };

  useEffect(() => {
    setSurahs([
      "الفاتحة",
      "البقرة",
      "آل عمران",
      "النساء",
      "المائدة",
      "الأنعام",
      "الأعراف",
      "الأنفال",
      "التوبة",
      "يونس",
      "هود",
      "يوسف",
      "الرعد",
      "إبراهيم",
      "الحجر",
      "النحل",
      "الإسراء",
      "الكهف",
      "مريم",
      "طه",
      "الأنبياء",
      "الحج",
      "المؤمنون",
      "النور",
      "الفرقان",
      "الشعراء",
      "النمل",
      "القصص",
      "العنكبوت",
      "الروم",
      "لقمان",
      "السجدة",
      "الأحزاب",
      "سبأ",
      "فاطر",
      "يس",
      "الصافات",
      "ص",
      "الزمر",
      "غافر",
      "فصلت",
      "الشورى",
      "الزخرف",
      "الدخان",
      "الجاثية",
      "الأحقاف",
      "محمد",
      "الفتح",
      "الحجرات",
      "ق",
      "الذاريات",
      "الطور",
      "النجم",
      "القمر",
      "الرحمن",
      "الواقعة",
      "الحديد",
      "المجادلة",
      "الحشر",
      "الممتحنة",
      "الصف",
      "الجمعة",
      "المنافقون",
      "التغابن",
      "الطلاق",
      "التحريم",
      "الملك",
      "القلم",
      "الحاقة",
      "المعارج",
      "نوح",
      "الجن",
      "المزمل",
      "المدثر",
      "القيامة",
      "الإنسان",
      "المرسلات",
      "النبأ",
      "النازعات",
      "عبس",
      "التكوير",
      "الانفطار",
      "المطففين",
      "الانشقاق",
      "البروج",
      "الطارق",
      "الأعلى",
      "الغاشية",
      "الفجر",
      "البلد",
      "الشمس",
      "الليل",
      "الضحى",
      "الشرح",
      "التين",
      "العلق",
      "القدر",
      "البينة",
      "الزلزلة",
      "العاديات",
      "القارعة",
      "التكاثر",
      "العصر",
      "الهمزة",
      "الفيل",
      "قريش",
      "الماعون",
      "الكوثر",
      "الكافرون",
      "النصر",
      "المسد",
      "الإخلاص",
      "الفلق",
      "الناس",
    ]);

    const mem = memorization.find((m) => m.id === parseInt(id));
    if (mem) {
      setFormData(mem);
    } else {
      Swal.fire({
        icon: "error",
        title: "غير موجود",
        text: "لم يتم العثور على التسميع المطلوب",
      }).then(() => navigate("/memorization"));
    }
    setIsLoading(false);
  }, [id, memorization, navigate]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));

    if (errors[name]) {
      setErrors((prev) => ({ ...prev, [name]: null }));
    }
  };

  const validate = () => {
    const newErrors = {};
    if (!formData.studentId) newErrors.studentId = "الطالب مطلوب";
    if (!formData.surah) newErrors.surah = "السورة مطلوبة";
    if (!formData.fromAya) newErrors.fromAya = "رقم الآية الأولى مطلوب";
    if (!formData.toAya) newErrors.toAya = "رقم الآية الأخيرة مطلوبة";
    if (!formData.date) newErrors.date = "التاريخ مطلوب";

    if (
      formData.fromAya &&
      formData.toAya &&
      parseInt(formData.fromAya) > parseInt(formData.toAya)
    ) {
      newErrors.toAya = "يجب أن تكون الآية الأخيرة أكبر أو تساوي الآية الأولى";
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
      setIsLoading(true);
      const updatedMemorization = {
        ...formData,
        studentId: parseInt(formData.studentId),
        fromAya: parseInt(formData.fromAya),
        toAya: parseInt(formData.toAya),
        mistakes: parseInt(formData.mistakes || 0),
      };

      updateMemorization(updatedMemorization);

      Swal.fire({
        icon: "success",
        title: "تم التعديل بنجاح",
        text: "تم تحديث بيانات التسميع بنجاح",
        confirmButtonText: "حسناً",
      }).then(() => {
        navigate("/memorization");
      });
    } catch (error) {
      Swal.fire({
        icon: "error",
        title: "خطأ",
        text: "حدث خطأ أثناء تعديل التسميع",
      });
    } finally {
      setIsLoading(false);
    }
  };

  if (isLoading || !formData) {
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
      <h3 className="mb-4">تعديل بيانات التسميع</h3>
      <Card>
        <Card.Body>
          <Form onSubmit={handleSubmit}>
            <Row>
              <Col md={6}>
                <Form.Group className="mb-3">
                  <Form.Label>
                    الطالب <span className="text-danger">*</span>
                  </Form.Label>
                  <Form.Select
                    name="studentId"
                    value={formData.studentId}
                    onChange={handleChange}
                    isInvalid={!!errors.studentId}
                  >
                    <option value="">اختر الطالب</option>
                    {students.map((s) => (
                      <option key={s.id} value={s.id}>
                        {s.name} - {getHalaqaDetails(s)}
                      </option>
                    ))}
                  </Form.Select>
                  <Form.Control.Feedback type="invalid">
                    {errors.studentId}
                  </Form.Control.Feedback>
                </Form.Group>
              </Col>
              <Col md={6}>
                <Form.Group className="mb-3">
                  <Form.Label>
                    تاريخ التسميع <span className="text-danger">*</span>
                  </Form.Label>
                  <Form.Control
                    type="date"
                    name="date"
                    value={formData.date}
                    onChange={handleChange}
                    isInvalid={!!errors.date}
                  />
                  <Form.Control.Feedback type="invalid">
                    {errors.date}
                  </Form.Control.Feedback>
                </Form.Group>
              </Col>
            </Row>

            <Row>
              <Col md={6}>
                <Form.Group className="mb-3">
                  <Form.Label>
                    السورة <span className="text-danger">*</span>
                  </Form.Label>
                  <Form.Select
                    name="surah"
                    value={formData.surah}
                    onChange={handleChange}
                    isInvalid={!!errors.surah}
                  >
                    <option value="">اختر السورة</option>
                    {surahs.map((surah, index) => (
                      <option key={index} value={surah}>
                        {surah}
                      </option>
                    ))}
                  </Form.Select>
                  <Form.Control.Feedback type="invalid">
                    {errors.surah}
                  </Form.Control.Feedback>
                </Form.Group>
              </Col>
              <Col md={3}>
                <Form.Group className="mb-3">
                  <Form.Label>
                    من آية <span className="text-danger">*</span>
                  </Form.Label>
                  <Form.Control
                    type="number"
                    name="fromAya"
                    value={formData.fromAya}
                    onChange={handleChange}
                    isInvalid={!!errors.fromAya}
                    min="1"
                  />
                  <Form.Control.Feedback type="invalid">
                    {errors.fromAya}
                  </Form.Control.Feedback>
                </Form.Group>
              </Col>
              <Col md={3}>
                <Form.Group className="mb-3">
                  <Form.Label>
                    إلى آية <span className="text-danger">*</span>
                  </Form.Label>
                  <Form.Control
                    type="number"
                    name="toAya"
                    value={formData.toAya}
                    onChange={handleChange}
                    isInvalid={!!errors.toAya}
                    min={formData.fromAya || 1}
                  />
                  <Form.Control.Feedback type="invalid">
                    {errors.toAya}
                  </Form.Control.Feedback>
                </Form.Group>
              </Col>
            </Row>

            <Row>
              <Col md={6}>
                <Form.Group className="mb-3">
                  <Form.Label>التقييم</Form.Label>
                  <Form.Select
                    name="evaluation"
                    value={formData.evaluation}
                    onChange={handleChange}
                  >
                    <option value="excellent">ممتاز</option>
                    <option value="good">جيد</option>
                    <option value="average">متوسط</option>
                  </Form.Select>
                </Form.Group>
              </Col>
              <Col md={6}>
                <Form.Group className="mb-3">
                  <Form.Label>عدد الأخطاء</Form.Label>
                  <Form.Control
                    type="number"
                    name="mistakes"
                    value={formData.mistakes}
                    onChange={handleChange}
                    min="0"
                  />
                </Form.Group>
              </Col>
            </Row>

            <Form.Group className="mb-3">
              <Form.Label>ملاحظات الطالب</Form.Label>
              <Form.Control
                as="textarea"
                rows={2}
                name="notes"
                value={formData.notes}
                onChange={handleChange}
              />
            </Form.Group>

            <Form.Group className="mb-3">
              <Form.Label>ملاحظات المدرس</Form.Label>
              <Form.Control
                as="textarea"
                rows={2}
                name="teacherNotes"
                value={formData.teacherNotes}
                onChange={handleChange}
              />
            </Form.Group>

            {Object.keys(errors).length > 0 && (
              <Alert variant="danger">
                <ul className="mb-0">
                  {Object.values(errors).map((err, idx) => (
                    <li key={idx}>{err}</li>
                  ))}
                </ul>
              </Alert>
            )}

            <div className="d-flex justify-content-end mt-4">
              <Button
                variant="outline-secondary"
                className="me-2"
                onClick={() => navigate("/memorization")}
                disabled={isLoading}
              >
                <i className="fas fa-times me-2"></i> إلغاء
              </Button>
              <Button variant="primary" type="submit" disabled={isLoading}>
                {isLoading ? (
                  <>
                    <span
                      className="spinner-border spinner-border-sm me-2"
                      role="status"
                    />
                    جاري الحفظ...
                  </>
                ) : (
                  <>
                    <i className="fas fa-save me-2"></i> حفظ التعديلات
                  </>
                )}
              </Button>
            </div>
          </Form>
        </Card.Body>
      </Card>
    </div>
  );
};

export default EditMemorization;
