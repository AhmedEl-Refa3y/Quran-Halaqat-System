import React, { useState, useEffect, useContext } from "react";
import { useNavigate } from "react-router-dom";
import { Form, Button, Card, Row, Col, Alert } from "react-bootstrap";
import { UserContext } from "../../context/UserContext";
import Swal from "sweetalert2";

const AddMemorization = () => {
  const navigate = useNavigate();
  const { users, addMemorization, halaqat } = useContext(UserContext);

  const [formData, setFormData] = useState({
    studentId: "",
    surah: "",
    fromAya: "",
    toAya: "",
    evaluation: "excellent",
    mistakes: 0,
    date: new Date().toISOString().split("T")[0],
    notes: "",
    teacherNotes: "",
  });

  const [errors, setErrors] = useState({});
  const [isLoading, setIsLoading] = useState(false);
  const [surahs, setSurahs] = useState([]);

  const students = users.filter((user) => user.role === "student");

  // const currentTeacherHalaqat = halaqat.filter(
  //   (h) =>
  //     String(h.teacherId) === String(users.find((u) => u.id === user?.id)?.id)
  // );

  // const students = users.filter((user) => {
  //   if (user.role !== "student") return false;
  //   return currentTeacherHalaqat.some(
  //     (h) => String(h.id) === String(user.halaqaId || user.halaqa)
  //   );
  // });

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
  }, []);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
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

    setIsLoading(true);
    try {
      const newMemorization = {
        ...formData,
        id: Date.now(),
        studentId: parseInt(formData.studentId),
        fromAya: parseInt(formData.fromAya),
        toAya: parseInt(formData.toAya),
        mistakes: parseInt(formData.mistakes),
      };

      addMemorization(newMemorization);

      Swal.fire({
        icon: "success",
        title: "تمت الإضافة بنجاح",
        text: "تم تسجيل التسميع الجديد بنجاح",
        confirmButtonText: "حسناً",
      }).then(() => {
        navigate("/memorization");
      });
    } catch (error) {
      Swal.fire({
        icon: "error",
        title: "خطأ",
        text: "حدث خطأ أثناء إضافة التسميع",
      });
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div>
      <h3 className="mb-4">إضافة تسميع جديد</h3>

      <Card>
        <Card.Body>
          <Form onSubmit={handleSubmit}>
            <Row>
              <Col md={6}>
                <Form.Group className="mb-3" controlId="studentId">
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
                    {students.map((student) => (
                      <option key={student.id} value={student.id}>
                        {student.name} - {getHalaqaDetails(student)}
                      </option>
                    ))}
                  </Form.Select>
                  <Form.Control.Feedback type="invalid">
                    {errors.studentId}
                  </Form.Control.Feedback>
                </Form.Group>
              </Col>

              <Col md={6}>
                <Form.Group className="mb-3" controlId="date">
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
                <Form.Group className="mb-3" controlId="surah">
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
                <Form.Group className="mb-3" controlId="fromAya">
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
                <Form.Group className="mb-3" controlId="toAya">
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
                <Form.Group className="mb-3" controlId="evaluation">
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
                <Form.Group className="mb-3" controlId="mistakes">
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

            <Form.Group className="mb-3" controlId="notes">
              <Form.Label>ملاحظات الطالب</Form.Label>
              <Form.Control
                as="textarea"
                rows={2}
                name="notes"
                value={formData.notes}
                onChange={handleChange}
                placeholder="ملاحظات الطالب على التسميع"
              />
            </Form.Group>

            <Form.Group className="mb-3" controlId="teacherNotes">
              <Form.Label>ملاحظات المدرس</Form.Label>
              <Form.Control
                as="textarea"
                rows={2}
                name="teacherNotes"
                value={formData.teacherNotes}
                onChange={handleChange}
                placeholder="ملاحظات المدرس على التسميع"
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
                    <i className="fas fa-save me-2"></i> حفظ التسميع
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

export default AddMemorization;
