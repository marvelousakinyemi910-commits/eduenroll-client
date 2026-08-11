import { Routes, Route } from "react-router-dom";
import { DashboardLayout } from "@/components/layout/DashboardLayout";
import { ProtectedRoute } from "@/components/common/ProtectedRoute";

import LandingPage from "@/pages/LandingPage";
import NotFoundPage from "@/pages/NotFoundPage";
import LoginPage from "@/pages/auth/LoginPage";
import RegisterPage from "@/pages/auth/RegisterPage";
import ProfilePage from "@/pages/ProfilePage";

import StudentDashboard from "@/pages/student/StudentDashboard";
import CoursesPage from "@/pages/student/CoursesPage";
import CourseDetailsPage from "@/pages/student/CourseDetailsPage";
import RegistrationsPage from "@/pages/student/RegistrationsPage";
import TimetablePage from "@/pages/student/TimetablePage";
import TranscriptPage from "@/pages/student/TranscriptPage";

import AdminDashboard from "@/pages/admin/AdminDashboard";
import AdminStudentsPage from "@/pages/admin/AdminStudentsPage";
import AdminInstructorsPage from "@/pages/admin/AdminInstructorsPage";
import AdminDepartmentsPage from "@/pages/admin/AdminDepartmentsPage";
import AdminSemestersPage from "@/pages/admin/AdminSemestersPage";
import AdminCoursesPage from "@/pages/admin/AdminCoursesPage";
import AdminRegistrationsPage from "@/pages/admin/AdminRegistrationsPage";
import AdminReportsPage from "@/pages/admin/AdminReportsPage";

export default function App() {
  return (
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
  );
}
