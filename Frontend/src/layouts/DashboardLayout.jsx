import React, { useState, useContext } from "react";
import { Link, Outlet, useNavigate, useLocation } from "react-router-dom";
import { UserContext } from "../context/UserContext";
import LoadingSpinner from "../components/LoadingSpinner";
import {
  Navbar,
  Nav,
  Button,
  Container,
  Offcanvas,
  Alert,
} from "react-bootstrap";

const DashboardLayout = () => {
  const [showSidebar, setShowSidebar] = useState(false);
  const { user, logout } = useContext(UserContext);
  const navigate = useNavigate();
  const location = useLocation();

  if (!user) return <LoadingSpinner />;

  const handleLogout = () => {
    logout();
    navigate("/auth/login");
  };

  const getRoleName = (role) => {
    switch (role) {
      case "admin":
        return "مدير النظام";
      case "teacher":
        return "مدرس";
      case "student":
        return "طالب";
      // case "parent":
      //   return "ولي أمر";
      default:
        return "مستخدم";
    }
  };

  const isHome = location.pathname === "/";

  // ✅ عناصر القائمة الجانبية بناءً على الدور
  const getNavLinks = () => {
    const links = [];

    if (user.role === "admin") {
      links.push({ to: "/", icon: "home", label: "لوحة التحكم" });
      links.push({
        to: "/teachers",
        icon: "chalkboard-teacher",
        label: "المدرسين",
      });
      links.push({
        to: "/payments",
        icon: "money-bill-wave",
        label: "المدفوعات",
      });
    }

    if (["admin", "teacher"].includes(user.role)) {
      links.push({ to: "/halaqat", icon: "mosque", label: "الحلقات" });
      links.push({ to: "/students", icon: "users", label: "الطلاب" });
      links.push({
        to: "/attendance",
        icon: "clipboard-check",
        label: "الحضور والغياب",
      });
    }

    if (user.role === "student") {
      links.push({
        to: "/student-payments",
        icon: "credit-card",
        label: "مدفوعاتي",
      });
    }

    // if (user.role === "parent") {
    //   links.push({ to: "/parent", icon: "users", label: "أبنائي" });
    // }

    links.push(
      // { to: "/parent", icon: "users", label: "أبنائي" },
      { to: "/memorization", icon: "book-quran", label: "متابعة الحفظ" },
      { to: "/messages", icon: "envelope", label: "الرسائل" },
      { to: "/profile", icon: "user", label: "الملف الشخصي" }
    );

    return links;
  };

  const renderNavLinks = (onClick) =>
    getNavLinks().map(({ to, icon, label }) => (
      <Nav.Link
        as={Link}
        to={to}
        key={to}
        onClick={onClick}
        className="text-white"
      >
        <i className={`fas fa-${icon} me-2`}></i> {label}
      </Nav.Link>
    ));

  return (
    <div className="d-flex">
      {/* Sidebar - Desktop */}
      <div className="d-none d-md-block sidebar bg-dark min-vh-100">
        <div className="p-3 text-center text-white">
          <h4 className="mb-0">إدارة الحلقات</h4>
          <small className="text-white-50">تحفيظ القرآن الكريم</small>
        </div>
        <hr className="bg-light my-2" />
        <Nav className="flex-column p-3">{renderNavLinks()}</Nav>
      </div>

      {/* Sidebar - Mobile */}
      <Offcanvas
        show={showSidebar}
        onHide={() => setShowSidebar(false)}
        placement="start"
      >
        <Offcanvas.Header closeButton>
          <Offcanvas.Title>القائمة</Offcanvas.Title>
        </Offcanvas.Header>
        <Offcanvas.Body>
          <Nav className="flex-column">
            {renderNavLinks(() => setShowSidebar(false))}
          </Nav>
        </Offcanvas.Body>
      </Offcanvas>

      {/* Main Content */}
      <div className="main-content flex-grow-1">
        <Navbar bg="light" expand="md" className="mb-4 rounded shadow-sm">
          <Container fluid>
            <Button
              variant="outline-primary"
              className="d-md-none me-2"
              onClick={() => setShowSidebar(true)}
            >
              <i className="fas fa-bars"></i>
            </Button>
            <Navbar.Brand as={Link} to="/" className="fw-bold text-primary">
              <i className="fas fa-mosque me-2"></i> إدارة الحلقات
            </Navbar.Brand>
            <Navbar.Toggle aria-controls="navbar-nav" />
            <Navbar.Collapse id="navbar-nav" className="justify-content-end">
              <Nav className="align-items-center">
                <Nav.Link
                  as={Link}
                  to="/profile"
                  className="d-flex align-items-center"
                >
                  <i className="fas fa-user-circle me-2"></i>
                  <span>{user.name}</span>
                  <small className="text-muted ms-2">
                    ({getRoleName(user.role)})
                  </small>
                </Nav.Link>
                <Button
                  variant="outline-danger"
                  size="sm"
                  className="ms-3"
                  onClick={handleLogout}
                >
                  <i className="fas fa-sign-out-alt me-1"></i> تسجيل الخروج
                </Button>
              </Nav>
            </Navbar.Collapse>
          </Container>
        </Navbar>

        {/* Conditional Dashboard */}
        {isHome && user.role !== "admin" ? (
          <Container>
            <Alert variant="info" className="text-center">
              مرحبًا {user.name} 👋 <br />
              يمكنك البدء من القائمة الجانبية لاستخدام النظام.
            </Alert>
          </Container>
        ) : (
          <Outlet />
        )}
      </div>
    </div>
  );
};

export default DashboardLayout;
