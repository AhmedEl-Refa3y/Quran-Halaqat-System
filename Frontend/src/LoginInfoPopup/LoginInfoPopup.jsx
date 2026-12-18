import React, { useState, useEffect } from "react";
import "./LoginInfoPopup.css";

const LoginInfoPopup = () => {
  const [visible, setVisible] = useState(true);

  useEffect(() => {
    const timer = setTimeout(() => setVisible(false), 50000);
    return () => clearTimeout(timer);
  }, []);

  if (!visible) return null;

  return (
    <div className="login-info-popup">
      <button className="close-btn" onClick={() => setVisible(false)}>
        ×
      </button>
      <h4>يمكنك تسجيل الدخول باستخدام أي من الحساب التالي:</h4>
      <ul>
        <li>
          <strong>مدير النظام:</strong> admin@halqa.com / password123
        </li>
        {/* <li>
          <strong>مدرس:</strong> teacher@example.com / password123
        </li>
        <li>
          <strong>طالب:</strong> student@example.com / password123
        </li>
        <li>
          <strong>ولي أمر:</strong> parent@example.com / password123
        </li> */}
      </ul>
    </div>
  );
};

export default LoginInfoPopup;
