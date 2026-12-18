import { Routes, Route } from "react-router-dom";
import { Suspense, lazy } from "react";
import { UserProvider } from "./context/UserContext";
import PrivateRoute from "./components/PrivateRoute";
import LoginInfoPopup from "./LoginInfoPopup/LoginInfoPopup";

const ParentDashboard = lazy(() =>
  import("./pages/ParentDashboard/ParentDashboard")
);

// Layouts
const DashboardLayout = lazy(() => import("./layouts/DashboardLayout"));
const AuthLayout = lazy(() => import("./layouts/AuthLayout"));

// Auth
const Login = lazy(() => import("./pages/auth/Login"));

// Dashboard Pages
const Dashboard = lazy(() => import("./pages/dashboard/Dashboard"));

const Students = lazy(() => import("./pages/students/Students"));
const AddStudent = lazy(() => import("./pages/students/AddStudent"));
const EditStudent = lazy(() => import("./pages/students/EditStudent"));
const StudentPayments = lazy(() => import("./pages/students/StudentPayments"));

const Teachers = lazy(() => import("./pages/teachers/Teachers"));
const AddTeacher = lazy(() => import("./pages/teachers/AddTeacher"));
const EditTeacher = lazy(() => import("./pages/teachers/EditTeacher"));

const Halaqat = lazy(() => import("./pages/halaqat/Halaqat"));
const AddHalaqa = lazy(() => import("./pages/halaqat/AddHalaqa"));
const EditHalaqa = lazy(() => import("./pages/halaqat/EditHalaqa"));

const Attendance = lazy(() => import("./pages/attendance/Attendance"));

const Memorization = lazy(() => import("./pages/memorization/Memorization"));
const AddMemorization = lazy(() =>
  import("./pages/memorization/AddMemorization")
);
const EditMemorization = lazy(() =>
  import("./pages/memorization/EditMemorization")
);

const Messages = lazy(() => import("./pages/messages/Messages"));
const Profile = lazy(() => import("./pages/profile/Profile"));
const Payments = lazy(() => import("./pages/Payments/Payments"));

const NotFound = lazy(() => import("./pages/NotFound"));

const App = () => {
  return (
    <UserProvider>
      <Suspense
        fallback={
          <div className="d-flex justify-content-center align-items-center vh-100 bg-light">
            <div className="text-center">
              <div
                className="spinner-border text-primary"
                role="status"
                style={{ width: "4rem", height: "4rem" }}
              >
                <span className="visually-hidden">جاري التحميل...</span>
              </div>
              <p className="mt-3 fw-bold">جارٍ تحميل الصفحة...</p>
            </div>
          </div>
        }
      >
        <LoginInfoPopup />

        <Routes>
          {/* Public Auth Routes */}
          <Route path="/auth" element={<AuthLayout />}>
            <Route path="login" element={<Login />} />
          </Route>

          {/* Protected Routes */}
          <Route
            path="/"
            element={
              <PrivateRoute>
                <DashboardLayout />
              </PrivateRoute>
            }
          >
            <Route index element={<Dashboard />} />

            {/* Students */}
            <Route path="students" element={<Students />} />
            <Route path="students/add" element={<AddStudent />} />
            <Route path="students/edit/:id" element={<EditStudent />} />
            <Route path="student-payments" element={<StudentPayments />} />

            {/* Teachers */}
            <Route path="teachers" element={<Teachers />} />
            <Route path="teachers/add" element={<AddTeacher />} />
            <Route path="teachers/edit/:id" element={<EditTeacher />} />

            {/* Halaqat */}
            <Route path="halaqat" element={<Halaqat />} />
            <Route path="halaqat/add" element={<AddHalaqa />} />
            <Route path="halaqat/edit/:id" element={<EditHalaqa />} />

            {/* Memorization */}
            <Route path="memorization" element={<Memorization />} />
            <Route path="memorization/add" element={<AddMemorization />} />
            <Route
              path="memorization/edit/:id"
              element={<EditMemorization />}
            />

            {/* Other Pages */}
            <Route path="parent" element={<ParentDashboard />} />
            <Route path="attendance" element={<Attendance />} />
            <Route path="messages" element={<Messages />} />
            <Route path="profile" element={<Profile />} />
            <Route path="payments" element={<Payments />} />
          </Route>

          {/* 404 Not Found */}
          <Route path="*" element={<NotFound />} />
        </Routes>
      </Suspense>
    </UserProvider>
  );
};

export default App;
