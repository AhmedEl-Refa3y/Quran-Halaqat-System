import React, { useState, useContext } from "react";
import {
  Row,
  Col,
  Card,
  Form,
  Button,
  Alert,
  Tab,
  Tabs,
} from "react-bootstrap";
import { UserContext } from "../../context/UserContext";
import Swal from "sweetalert2";

const Profile = () => {
  const { user, logout } = useContext(UserContext);

  const [activeTab, setActiveTab] = useState("info");

  const [formData, setFormData] = useState({
    name: user?.name || "",
    email: user?.email || "",
    phone: user?.phone || "",
    currentPassword: "",
    newPassword: "",
    confirmPassword: "",
  });

  const [errors, setErrors] = useState({});
  const [infoSuccess, setInfoSuccess] = useState(false);
  const [passwordSuccess, setPasswordSuccess] = useState(false);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
    if (errors[name]) {
      setErrors((prev) => ({
        ...prev,
        [name]: null,
      }));
    }
  };

  const validateInfo = () => {
    const newErrors = {};
    if (!formData.name.trim()) newErrors.name = "الاسم مطلوب";
    if (!formData.email.trim()) newErrors.email = "البريد الإلكتروني مطلوب";
    return newErrors;
  };

  const validatePassword = () => {
    const newErrors = {};
    if (!formData.currentPassword)
      newErrors.currentPassword = "كلمة المرور الحالية مطلوبة";
    if (!formData.newPassword)
      newErrors.newPassword = "كلمة المرور الجديدة مطلوبة";
    if (formData.newPassword !== formData.confirmPassword)
      newErrors.confirmPassword = "كلمة المرور غير متطابقة";
    return newErrors;
  };

  const handleInfoSubmit = (e) => {
    e.preventDefault();
    const validationErrors = validateInfo();
    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors);
      return;
    }

    // محاكاة تحديث البيانات
    setTimeout(() => {
      Swal.fire({
        icon: "success",
        title: "تم التحديث",
        text: "تم تحديث المعلومات الشخصية بنجاح",
      });
      setErrors({});
      setInfoSuccess(true);
      setTimeout(() => setInfoSuccess(false), 3000);
    }, 800);
  };

  const handlePasswordSubmit = (e) => {
    e.preventDefault();
    const validationErrors = validatePassword();
    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors);
      return;
    }

    // محاكاة تغيير كلمة المرور
    setTimeout(() => {
      Swal.fire({
        icon: "success",
        title: "تم التحديث",
        text: "تم تغيير كلمة المرور بنجاح",
      });
      setFormData((prev) => ({
        ...prev,
        currentPassword: "",
        newPassword: "",
        confirmPassword: "",
      }));
      setErrors({});
      setPasswordSuccess(true);
      setTimeout(() => setPasswordSuccess(false), 3000);
    }, 800);
  };

  return (
    <div>
      <h3 className="mb-4">الملف الشخصي</h3>

      <Card>
        <Card.Body>
          <Tabs
            activeKey={activeTab}
            onSelect={(k) => setActiveTab(k)}
            className="mb-3"
            justify
          >
            <Tab eventKey="info" title="المعلومات الشخصية">
              <Form onSubmit={handleInfoSubmit} className="mt-3">
                {infoSuccess && (
                  <Alert variant="success">تم تحديث البيانات بنجاح</Alert>
                )}
                <Row>
                  <Col md={6}>
                    <Form.Group className="mb-3">
                      <Form.Label>الاسم الكامل</Form.Label>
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
                      <Form.Label>البريد الإلكتروني</Form.Label>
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

                <Form.Group className="mb-3">
                  <Form.Label>رقم الهاتف</Form.Label>
                  <Form.Control
                    type="text"
                    name="phone"
                    value={formData.phone}
                    onChange={handleChange}
                  />
                </Form.Group>

                <Button variant="primary" type="submit">
                  حفظ التغييرات
                </Button>
              </Form>
            </Tab>

            <Tab eventKey="password" title="تغيير كلمة المرور">
              <Form onSubmit={handlePasswordSubmit} className="mt-3">
                {passwordSuccess && (
                  <Alert variant="success">تم تغيير كلمة المرور بنجاح</Alert>
                )}
                <Form.Group className="mb-3">
                  <Form.Label>كلمة المرور الحالية</Form.Label>
                  <Form.Control
                    type="password"
                    name="currentPassword"
                    value={formData.currentPassword}
                    onChange={handleChange}
                    isInvalid={!!errors.currentPassword}
                  />
                  <Form.Control.Feedback type="invalid">
                    {errors.currentPassword}
                  </Form.Control.Feedback>
                </Form.Group>

                <Form.Group className="mb-3">
                  <Form.Label>كلمة المرور الجديدة</Form.Label>
                  <Form.Control
                    type="password"
                    name="newPassword"
                    value={formData.newPassword}
                    onChange={handleChange}
                    isInvalid={!!errors.newPassword}
                  />
                  <Form.Control.Feedback type="invalid">
                    {errors.newPassword}
                  </Form.Control.Feedback>
                </Form.Group>

                <Form.Group className="mb-3">
                  <Form.Label>تأكيد كلمة المرور الجديدة</Form.Label>
                  <Form.Control
                    type="password"
                    name="confirmPassword"
                    value={formData.confirmPassword}
                    onChange={handleChange}
                    isInvalid={!!errors.confirmPassword}
                  />
                  <Form.Control.Feedback type="invalid">
                    {errors.confirmPassword}
                  </Form.Control.Feedback>
                </Form.Group>

                <Button variant="primary" type="submit">
                  تغيير كلمة المرور
                </Button>
              </Form>
            </Tab>
          </Tabs>
        </Card.Body>
      </Card>
    </div>
  );
};

export default Profile;
