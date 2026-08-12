import { Suspense, lazy } from "react";
import { Routes, Route } from "react-router-dom";
import { DashboardLayout } from "@/components/layout/DashboardLayout";
import { ProtectedRoute } from "@/components/common/ProtectedRoute";

const LandingPage = lazy(() => import("@/pages/LandingPage"));
const NotFoundPage = lazy(() => import("@/pages/NotFoundPage"));
const LoginPage = lazy(() => import("@/pages/auth/LoginPage"));
const RegisterPage = lazy(() => import("@/pages/auth/RegisterPage"));
const ProfilePage = lazy(() => import("@/pages/ProfilePage"));

const StudentDashboard = lazy(() => import("@/pages/student/StudentDashboard"));
const CoursesPage = lazy(() => import("@/pages/student/CoursesPage"));
const CourseDetailsPage = lazy(() => import("@/pages/student/CourseDetailsPage"));
const RegistrationsPage = lazy(() => import("@/pages/student/RegistrationsPage"));
const TimetablePage = lazy(() => import("@/pages/student/TimetablePage"));
const TranscriptPage = lazy(() => import("@/pages/student/TranscriptPage"));

const AdminDashboard = lazy(() => import("@/pages/admin/AdminDashboard"));
const AdminStudentsPage = lazy(() => import("@/pages/admin/AdminStudentsPage"));
const AdminInstructorsPage = lazy(() => import("@/pages/admin/AdminInstructorsPage"));
const AdminDepartmentsPage = lazy(() => import("@/pages/admin/AdminDepartmentsPage"));
const AdminSemestersPage = lazy(() => import("@/pages/admin/AdminSemestersPage"));
const AdminCoursesPage = lazy(() => import("@/pages/admin/AdminCoursesPage"));
const AdminRegistrationsPage = lazy(() => import("@/pages/admin/AdminRegistrationsPage"));
const AdminReportsPage = lazy(() => import("@/pages/admin/AdminReportsPage"));

function PageLoader() {
  return (
    <div style={{ display: "flex", justifyContent: "center", padding: "4rem" }}>
      Loading...
    </div>
  );
}

export default function App() {
  return (
    <Suspense fallback={<PageLoader />}>
      <Routes>
        <Route path="/" element={<LandingPage />} />
        <Route path="/login" element={<LoginPage />} />
        <Route path="/register" element={<RegisterPage />} />
        {/* Student */}
        <Route element={<ProtectedRoute allow={["STUDENT"]} />}>
          <Route element={<DashboardLayout />}>
            <Route path="/student/dashboard" element={<StudentDashboard />} />
            <Route path="/student/courses" element={<CoursesPage />} />
            <Route path="/student/courses/:id" element={<CourseDetailsPage />} />
            <Route path="/student/registrations" element={<RegistrationsPage />} />
            <Route path="/student/timetable" element={<TimetablePage />} />
            <Route path="/student/transcript" element={<TranscriptPage />} />
          </Route>
        </Route>
        {/* Admin */}
        <Route element={<ProtectedRoute allow={["ADMIN"]} />}>
          <Route element={<DashboardLayout />}>
            <Route path="/admin/dashboard" element={<AdminDashboard />} />
            <Route path="/admin/students" element={<AdminStudentsPage />} />
            <Route path="/admin/instructors" element={<AdminInstructorsPage />} />
            <Route path="/admin/departments" element={<AdminDepartmentsPage />} />
            <Route path="/admin/semesters" element={<AdminSemestersPage />} />
            <Route path="/admin/courses" element={<AdminCoursesPage />} />
            <Route path="/admin/registrations" element={<AdminRegistrationsPage />} />
            <Route path="/admin/reports" element={<AdminReportsPage />} />
          </Route>
        </Route>
        {/* Shared */}
        <Route element={<ProtectedRoute allow={["STUDENT", "ADMIN", "INSTRUCTOR"]} />}>
          <Route element={<DashboardLayout />}>
            <Route path="/profile" element={<ProfilePage />} />
          </Route>
        </Route>
        <Route path="*" element={<NotFoundPage />} />
      </Routes>
    </Suspense>
  );
}