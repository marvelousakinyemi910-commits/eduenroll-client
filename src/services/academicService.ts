import { api } from "@/lib/api";
import { Department, Semester, Instructor, Student, PaginatedResponse, Transcript } from "@/types";

export const departmentService = {
  async list() {
    const res = await api.get("/departments");
    return res.data.data as Department[];
  },
  async create(payload: Partial<Department>) {
    const res = await api.post("/departments", payload);
    return res.data.data as Department;
  },
  async update(id: string, payload: Partial<Department>) {
    const res = await api.put(`/departments/${id}`, payload);
    return res.data.data as Department;
  },
  async remove(id: string) {
    await api.delete(`/departments/${id}`);
  },
};

export const semesterService = {
  async list() {
    const res = await api.get("/semesters");
    return res.data.data as Semester[];
  },
  async active() {
    const res = await api.get("/semesters/active");
    return res.data.data as Semester | null;
  },
  async create(payload: Partial<Semester>) {
    const res = await api.post("/semesters", payload);
    return res.data.data as Semester;
  },
  async update(id: string, payload: Partial<Semester>) {
    const res = await api.put(`/semesters/${id}`, payload);
    return res.data.data as Semester;
  },
  async closeRegistration(id: string) {
    const res = await api.post(`/semesters/${id}/close-registration`);
    return res.data.data as Semester;
  },
  async remove(id: string) {
    await api.delete(`/semesters/${id}`);
  },
};

export const instructorService = {
  async list(filters: { search?: string; departmentId?: string; page?: number; limit?: number } = {}) {
    const res = await api.get("/instructors", { params: filters });
    return res.data as PaginatedResponse<Instructor> & { success: boolean };
  },
  async create(payload: any) {
    const res = await api.post("/instructors", payload);
    return res.data.data as Instructor;
  },
  async update(id: string, payload: any) {
    const res = await api.put(`/instructors/${id}`, payload);
    return res.data.data as Instructor;
  },
  async remove(id: string) {
    await api.delete(`/instructors/${id}`);
  },
};

export const studentService = {
  async list(filters: { search?: string; departmentId?: string; page?: number; limit?: number } = {}) {
    const res = await api.get("/students", { params: filters });
    return res.data as PaginatedResponse<Student> & { success: boolean };
  },
  async get(id: string) {
    const res = await api.get(`/students/${id}`);
    return res.data.data as Student;
  },
  async create(payload: any) {
    const res = await api.post("/students", payload);
    return res.data.data as Student;
  },
  async update(id: string, payload: any) {
    const res = await api.put(`/students/${id}`, payload);
    return res.data.data as Student;
  },
  async remove(id: string) {
    await api.delete(`/students/${id}`);
  },
  async myTranscript() {
    const res = await api.get("/students/me/transcript");
    return res.data.data as Transcript;
  },
  async transcriptFor(id: string) {
    const res = await api.get(`/students/${id}/transcript`);
    return res.data.data as Transcript;
  },
};

export const gradeService = {
  async assign(registrationId: string, letter: string) {
    const res = await api.post("/grades", { registrationId, letter });
    return res.data.data;
  },
  async mine() {
    const res = await api.get("/grades/me");
    return res.data.data;
  },
};

export const dashboardService = {
  async student() {
    const res = await api.get("/dashboard/student");
    return res.data.data;
  },
  async admin() {
    const res = await api.get("/dashboard/admin");
    return res.data.data;
  },
};
