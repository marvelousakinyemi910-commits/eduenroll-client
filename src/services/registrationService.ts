import { api } from "@/lib/api";
import { Registration, RegistrationStatus } from "@/types";

export const registrationService = {
  async myRegistrations(semesterId?: string) {
    const res = await api.get("/registrations/student", { params: { semesterId } });
    return res.data.data as Registration[];
  },
  async register(courseId: string) {
    const res = await api.post("/registrations", { courseId });
    return res.data.data as Registration;
  },
  async drop(registrationId: string) {
    const res = await api.delete(`/registrations/${registrationId}`);
    return res.data.data as Registration;
  },
  async myTimetable(semesterId: string) {
    const res = await api.get("/registrations/timetable", { params: { semesterId } });
    return res.data.data as {
      courseCode: string;
      title: string;
      day: string | null;
      start: string | null;
      end: string | null;
      venue: string | null;
    }[];
  },
  async forCourse(courseId: string) {
    const res = await api.get(`/registrations/course/${courseId}`);
    return res.data.data as Registration[];
  },
  async updateStatus(registrationId: string, status: Extract<RegistrationStatus, "APPROVED" | "REJECTED">) {
    const res = await api.patch(`/registrations/${registrationId}/status`, { status });
    return res.data.data as Registration;
  },
};
