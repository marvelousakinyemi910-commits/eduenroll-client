import { useQuery } from "@tanstack/react-query";
import { Users, BookOpen, UserCog, ClipboardList } from "lucide-react";
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid } from "recharts";
import { Card, CardHeader, CardTitle } from "@/components/ui/Card";
import { Skeleton } from "@/components/ui/Skeleton";
import { SeatMeter } from "@/components/ui/SeatMeter";
import { dashboardService } from "@/services/academicService";
import { AdminDashboardData } from "@/types";

const stat = (icon: React.ReactNode, label: string, value: React.ReactNode) => (
  <Card className="flex items-center gap-4">
    <div className="w-11 h-11 rounded-xl bg-mint flex items-center justify-center shrink-0">{icon}</div>
    <div>
      <p className="text-xs text-gray-400 font-mono uppercase tracking-wide">{label}</p>
      <p className="font-display text-xl font-bold text-ink">{value}</p>
    </div>
  </Card>
);

export default function AdminDashboard() {
  const { data, isLoading } = useQuery<AdminDashboardData>({
    queryKey: ["dashboard", "admin"],
    queryFn: dashboardService.admin,
  });

  if (isLoading) {
    return (
      <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {Array.from({ length: 4 }).map((_, i) => <Skeleton key={i} className="h-24" />)}
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-2xl font-bold text-ink">Admin Overview</h1>
        <p className="text-sm text-gray-500 mt-1">
          {data?.activeSemester ? `${data.activeSemester.name} · ${data.activeSemester.session}` : "No active semester"}
        </p>
      </div>

      <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {stat(<Users className="w-5 h-5 text-forest-700" />, "Students", data?.students ?? 0)}
        {stat(<BookOpen className="w-5 h-5 text-forest-700" />, "Courses", data?.courses ?? 0)}
        {stat(<UserCog className="w-5 h-5 text-forest-700" />, "Instructors", data?.instructors ?? 0)}
        {stat(<ClipboardList className="w-5 h-5 text-forest-700" />, "Active Registrations", data?.registrations ?? 0)}
      </div>

      <div className="grid lg:grid-cols-2 gap-6">
        <Card>
          <CardHeader><CardTitle>Enrollment by Department</CardTitle></CardHeader>
          {data?.departmentEnrollment?.length ? (
            <div className="h-64">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={data.departmentEnrollment}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#F1F5F2" />
                  <XAxis dataKey="department" tick={{ fontSize: 11, fill: "#9CA3AF" }} axisLine={false} tickLine={false} />
                  <YAxis tick={{ fontSize: 12, fill: "#9CA3AF" }} axisLine={false} tickLine={false} />
                  <Tooltip contentStyle={{ borderRadius: 12, border: "1px solid #F1F5F2", fontSize: 13 }} />
                  <Bar dataKey="enrollment" fill="#14532D" radius={[6, 6, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          ) : (
            <p className="text-sm text-gray-400 py-10 text-center">No enrollment data yet.</p>
          )}
        </Card>

        <Card>
          <CardHeader><CardTitle>Most Popular Courses</CardTitle></CardHeader>
          <div className="space-y-4">
            {data?.popularCourses?.length ? (
              data.popularCourses.map((c) => (
                <div key={c.code}>
                  <div className="flex items-center justify-between text-sm mb-1">
                    <span className="font-mono text-xs text-forest-700 font-semibold">{c.code}</span>
                    <span className="text-ink truncate ml-2">{c.title}</span>
                  </div>
                  <SeatMeter current={c.currentEnrollment} max={c.maxStudents} />
                </div>
              ))
            ) : (
              <p className="text-sm text-gray-400 py-10 text-center">No courses yet.</p>
            )}
          </div>
        </Card>
      </div>
    </div>
  );
}
