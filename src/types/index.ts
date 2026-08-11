export type Role = "STUDENT" | "INSTRUCTOR" | "ADMIN";
export type RegistrationStatus = "PENDING" | "APPROVED" | "REJECTED" | "DROPPED";
export type GradeLetter = "A" | "B" | "C" | "D" | "E" | "F";

export interface Department {
  id: string;
  name: string;
  code: string;
  faculty: string;
}

export interface Semester {
  id: string;
  name: string;
  session: string;
  registrationStart: string;
  registrationEnd: string;
  isActive: boolean;
}

export interface Instructor {
  id: string;
  instructorNo: string;
  name: string;
  email: string;
  office?: string | null;
  phone?: string | null;
  departmentId: string;
  department?: Department;
}

export interface Student {
  id: string;
  studentNo: string;
  fullName: string;
  email: string;
  phone?: string | null;
  departmentId: string;
  department?: Department;
  faculty: string;
  level: number;
  gender?: "MALE" | "FEMALE" | "OTHER" | null;
  address?: string | null;
}

export interface Course {
  id: string;
  code: string;
  title: string;
  description?: string | null;
  credits: number;
  instructorId?: string | null;
  instructor?: Instructor | null;
  semesterId: string;
  semester?: Semester;
  departmentId: string;
  department?: Department;
  scheduleDay?: string | null;
  scheduleStart?: string | null;
  scheduleEnd?: string | null;
  venue?: string | null;
  maxStudents: number;
  currentEnrollment: number;
  prerequisites?: Course[];
}

export interface Grade {
  id: string;
  letter: GradeLetter;
  gradePoint: number;
}

export interface Registration {
  id: string;
  studentId: string;
  student?: Student;
  courseId: string;
  course: Course;
  semesterId: string;
  semester: Semester;
  status: RegistrationStatus;
  registeredAt: string;
  grade?: Grade | null;
}

export interface TranscriptSemester {
  semester: string;
  session: string;
  courses: { courseCode: string; courseTitle: string; credits: number; grade: GradeLetter; gradePoint: number }[];
  gpa: number;
}

export interface Transcript {
  semesters: TranscriptSemester[];
  cgpa: number;
  totalCredits: number;
}

export interface AuthUser {
  id: string;
  email: string;
  role: Role;
  student?: Student;
  instructor?: Instructor;
  admin?: { fullName: string };
}

export interface PaginatedResponse<T> {
  items: T[];
  total: number;
  page: number;
  limit: number;
  totalPages: number;
}

export interface StudentDashboardData {
  registeredCourses: number;
  currentCredits: number;
  cgpa: number;
  gpaTrend: { semester: string; gpa: number; credits: number }[];
  activeSemester: Semester | null;
}

export interface AdminDashboardData {
  students: number;
  courses: number;
  instructors: number;
  activeSemester: Semester | null;
  registrations: number;
  departmentEnrollment: { department: string; enrollment: number }[];
  popularCourses: { code: string; title: string; currentEnrollment: number; maxStudents: number }[];
}
