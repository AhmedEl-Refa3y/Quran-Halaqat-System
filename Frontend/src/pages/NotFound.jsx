import React from "react";
import { Link } from "react-router-dom";
import { Button } from "react-bootstrap";

const NotFound = () => {
  return (
    <div
      className="d-flex flex-column justify-content-center align-items-center"
      style={{ height: "100vh" }}
    >
      <h1 className="display-1 text-danger">404</h1>
      <h3 className="mb-4">الصفحة غير موجودة</h3>
      <p className="mb-4">
        عذراً، الصفحة التي تبحث عنها غير موجودة أو لا يمكن الوصول إليها.
      </p>
      <Button as={Link} to="/" variant="primary">
        العودة إلى الصفحة الرئيسية
      </Button>
    </div>
  );
};

export default NotFound;
