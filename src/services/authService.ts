import { api } from "@/lib/api";
import { AuthUser } from "@/types";

export interface RegisterPayload {
  email: string;
  password: string;
  fullName: string;
  role: "STUDENT" | "ADMIN";
  departmentId?: string;
  level?: number;
  faculty?: string;
  phone?: string;
}

export const authService = {
  async login(email: string, password: string) {
    const res = await api.post("/auth/login", { email, password });
    return res.data.data as { user: AuthUser; accessToken: string };
  },
  async register(payload: RegisterPayload) {
    const res = await api.post("/auth/register", payload);
    return res.data.data as { user: AuthUser; accessToken: string };
  },
  async logout() {
    await api.post("/auth/logout");
  },
  async refresh() {
    const res = await api.post("/auth/refresh");
    return res.data.data as { accessToken: string };
  },
  async profile() {
    const res = await api.get("/auth/profile");
    return res.data.data as AuthUser;
  },
};
