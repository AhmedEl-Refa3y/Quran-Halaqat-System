import React, { useContext } from "react";
import { Container, Row, Col, Card } from "react-bootstrap";
import { Bar, Line } from "react-chartjs-2";
import {
  Chart as ChartJS,
  BarElement,
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  Tooltip,
  Legend,
} from "chart.js";
import { UserContext } from "../../context/UserContext";

ChartJS.register(
  BarElement,
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  Tooltip,
  Legend
);

const Dashboard = () => {
  const { user, users, halaqat, attendance, memorization } =
    useContext(UserContext);

  const today = new Date().toISOString().split("T")[0];
  const todayAttendance = attendance.filter((a) => a.date === today);
  const presentCount = todayAttendance.filter(
    (a) => a.status === "present"
  ).length;
  const absentCount = todayAttendance.filter(
    (a) => a.status === "absent"
  ).length;

  const studentsCount = users.filter((u) => u.role === "student").length;
  const teachersCount = users.filter((u) => u.role === "teacher").length;
  const halaqatCount = halaqat.length;

  const targetStudents = 100; // العدد المستهدف
  const progressPercentage = Math.min(
    Math.round((studentsCount / targetStudents) * 100),
    100
  );

  const attendancePercentage =
    todayAttendance.length > 0
      ? `${Math.round((presentCount / todayAttendance.length) * 100)}%`
      : "0%";

  const stats = [
    {
      title: "عدد الطلاب",
      value: studentsCount,
      icon: "users",
      color: "primary",
    },
    {
      title: "عدد المدرسين",
      value: teachersCount,
      icon: "chalkboard-teacher",
      color: "success",
    },
    {
      title: "عدد الحلقات",
      value: halaqatCount,
      icon: "mosque",
      color: "warning",
    },
    {
      title: "نسبة التقدم في الاشتراك",
      value: `${progressPercentage}%`,
      icon: "chart-line",
      color: "info",
    },
  ];

  const getLastDays = (num) => {
    const days = [];
    for (let i = num - 1; i >= 0; i--) {
      const date = new Date();
      date.setDate(date.getDate() - i);
      const isoDate = date.toISOString().split("T")[0];
      const label = date.toLocaleDateString("ar-EG", { weekday: "short" });
      const count = attendance.filter(
        (a) => a.date === isoDate && a.status === "present"
      ).length;
      days.push({ label, value: count });
    }
    return days;
  };

  const chartData = {
    bar: {
      labels: ["طلاب", "مدرسين", "حلقات"],
      datasets: [
        {
          label: "الإجمالي",
          data: [studentsCount, teachersCount, halaqatCount],
          backgroundColor: ["#007bff", "#28a745", "#ffc107"],
        },
      ],
    },
    line: {
      labels: getLastDays(7).map((d) => d.label),
      datasets: [
        {
          label: "عدد الحضور",
          data: getLastDays(7).map((d) => d.value),
          fill: false,
          borderColor: "#17a2b8",
          backgroundColor: "#17a2b8",
          tension: 0.3,
        },
      ],
    },
  };

  const renderBadge = (type, value) => {
    let color = "secondary";
    let label = value;

    if (type === "attendance") {
      color = value === "present" ? "success" : "danger";
      label = value === "present" ? "حاضر" : "غائب";
    }

    if (type === "evaluation") {
      switch (value) {
        case "excellent":
          color = "success";
          label = "ممتاز";
          break;
        case "good":
          color = "primary";
          label = "جيد";
          break;
        default:
          color = "warning";
          label = "متوسط";
      }
    }

    return <span className={`badge bg-${color}`}>{label}</span>;
  };

  return (
    <Container>
      <h3 className="mb-4">مرحباً بك، {user?.name}</h3>

      {/* بطاقات الإحصائيات */}
      <Row className="g-4 mb-4">
        {stats.map((stat, i) => (
          <Col md={3} key={i}>
            <Card className="text-center h-100 shadow-sm border-0">
              <Card.Body>
                <div className={`text-${stat.color} mb-3`}>
                  <i className={`fas fa-${stat.icon} fa-3x`}></i>
                </div>
                <h5 className="mb-1">{stat.title}</h5>
                <h2 className={`text-${stat.color}`}>{stat.value}</h2>
              </Card.Body>
            </Card>
          </Col>
        ))}
      </Row>

      {/* الرسوم البيانية */}
      <Row className="mb-4">
        <Col md={4}>
          <Card className="shadow-sm border-0 text-center">
            <Card.Header>
              <h5 className="mb-0">نسبة الحضور اليوم</h5>
            </Card.Header>
            <Card.Body>
              <div className="text-info mb-3">
                <i className="fas fa-clipboard-check fa-3x"></i>
              </div>
              <h2 className="text-info">
                {presentCount} من {todayAttendance.length} -{" "}
                {attendancePercentage}
              </h2>
              <p className="text-muted mb-0">عدد الحضور مقارنة بالإجمالي</p>
            </Card.Body>
          </Card>
        </Col>

        <Col md={4}>
          <Card className="shadow-sm border-0">
            <Card.Header>
              <h5 className="mb-0">إحصائيات عامة</h5>
            </Card.Header>
            <Card.Body>
              <Bar data={chartData.bar} />
            </Card.Body>
          </Card>
        </Col>

        <Col md={4}>
          <Card className="shadow-sm border-0">
            <Card.Header>
              <h5 className="mb-0">الحضور خلال الأسبوع</h5>
            </Card.Header>
            <Card.Body>
              <Line data={chartData.line} />
            </Card.Body>
          </Card>
        </Col>
      </Row>

      {/* آخر الحضور والتسميع */}
      <Row>
        <Col md={6}>
          <Card className="mb-4 shadow-sm border-0">
            <Card.Header>
              <h5 className="mb-0">آخر الحضور</h5>
            </Card.Header>
            <Card.Body>
              <div className="table-responsive">
                <table className="table table-hover align-middle">
                  <thead>
                    <tr>
                      <th>الطالب</th>
                      <th>الحلقة</th>
                      <th>الحضور</th>
                    </tr>
                  </thead>
                  <tbody>
                    {attendance
                      .slice()
                      .reverse()
                      .slice(0, 3)
                      .map((item, i) => {
                        const student = users.find(
                          (u) => u.id === item.studentId
                        );
                        return (
                          <tr key={i}>
                            <td>{student?.name || "غير معروف"}</td>
                            <td>{item.halaqa}</td>
                            <td>{renderBadge("attendance", item.status)}</td>
                          </tr>
                        );
                      })}
                  </tbody>
                </table>
              </div>
            </Card.Body>
          </Card>
        </Col>

        <Col md={6}>
          <Card className="mb-4 shadow-sm border-0">
            <Card.Header>
              <h5 className="mb-0">آخر التسميعات</h5>
            </Card.Header>
            <Card.Body>
              <div className="table-responsive">
                <table className="table table-hover align-middle">
                  <thead>
                    <tr>
                      <th>الطالب</th>
                      <th>السورة</th>
                      <th>التقييم</th>
                    </tr>
                  </thead>
                  <tbody>
                    {memorization
                      .slice()
                      .reverse()
                      .slice(0, 3)
                      .map((item, i) => {
                        const student = users.find(
                          (u) => u.id === item.studentId
                        );
                        return (
                          <tr key={i}>
                            <td>{student?.name || "غير معروف"}</td>
                            <td>
                              {item.surah} ({item.fromAya} - {item.toAya})
                            </td>
                            <td>
                              {renderBadge("evaluation", item.evaluation)}
                            </td>
                          </tr>
                        );
                      })}
                  </tbody>
                </table>
              </div>
            </Card.Body>
          </Card>
        </Col>
      </Row>
    </Container>
  );
};

export default Dashboard;
