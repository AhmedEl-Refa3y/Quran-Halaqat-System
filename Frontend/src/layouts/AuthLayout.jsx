import React from "react";
import { Link, Outlet } from "react-router-dom";

const AuthLayout = () => {
  return (
    <div className="container-fluid vh-100 d-flex justify-content-center align-items-center bg-light">
      <div className="text-center mb-4">
        <Link to="/" className="text-decoration-none">
          <h1 className="text-primary mb-4">
            <i className="fas fa-mosque me-2"></i>
            إدارة حلقات تحفيظ القرآن الكريم
          </h1>
        </Link>
        <Outlet />
        {/* <p className="mt-3">
          لديك حساب بالفعل؟ <Link to="/auth/login">تسجيل الدخول</Link>
        </p> */}
      </div>
    </div>
  );
};

export default AuthLayout;
