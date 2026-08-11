import { api } from "@/lib/api";
import { Course, PaginatedResponse } from "@/types";

export interface CourseFilters {
  search?: string;
  departmentId?: string;
  semesterId?: string;
  instructorId?: string;
  page?: number;
  limit?: number;
}

export const courseService = {
  async list(filters: CourseFilters = {}) {
    const res = await api.get("/courses", { params: filters });
    return res.data as PaginatedResponse<Course> & { success: boolean };
  },
  async get(id: string) {
    const res = await api.get(`/courses/${id}`);
    return res.data.data as Course;
  },
  async create(payload: Partial<Course> & { prerequisiteCodes?: string[] }) {
    const res = await api.post("/courses", payload);
    return res.data.data as Course;
  },
  async update(id: string, payload: Partial<Course> & { prerequisiteCodes?: string[] }) {
    const res = await api.put(`/courses/${id}`, payload);
    return res.data.data as Course;
  },
  async remove(id: string) {
    await api.delete(`/courses/${id}`);
  },
};
