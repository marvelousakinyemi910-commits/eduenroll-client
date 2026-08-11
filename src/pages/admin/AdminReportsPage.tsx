import { useQuery } from "@tanstack/react-query";
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid, PieChart, Pie, Cell } from "recharts";
import { Card, CardHeader, CardTitle } from "@/components/ui/Card";
import { Skeleton } from "@/components/ui/Skeleton";
import { dashboardService } from "@/services/academicService";
import { AdminDashboardData } from "@/types";

const PIE_COLORS = ["#14532D", "#1B6636", "#2F7D4F", "#10B981", "#6EE7B7", "#A7F3D0"];

export default function AdminReportsPage() {
  const { data, isLoading } = useQuery<AdminDashboardData>({ queryKey: ["dashboard", "admin"], queryFn: dashboardService.admin });

  if (isLoading) {
    return (
      <div className="grid lg:grid-cols-2 gap-6">
        <Skeleton className="h-80" />
        <Skeleton className="h-80" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-2xl font-bold text-ink">Reports</h1>
        <p className="text-sm text-gray-500 mt-1">Enrollment trends and course popularity across the institution.</p>
      </div>

      <div className="grid lg:grid-cols-2 gap-6">
        <Card>
          <CardHeader><CardTitle>Department Enrollment Share</CardTitle></CardHeader>
          {data?.departmentEnrollment?.length ? (
            <div className="h-72">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={data.departmentEnrollment}
                    dataKey="enrollment"
                    nameKey="department"
                    innerRadius={60}
                    outerRadius={100}
                    paddingAngle={2}
                  >
                    {data.departmentEnrollment.map((_, i) => (
                      <Cell key={i} fill={PIE_COLORS[i % PIE_COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip contentStyle={{ borderRadius: 12, border: "1px solid #F1F5F2", fontSize: 13 }} />
                </PieChart>
              </ResponsiveContainer>
            </div>
          ) : (
            <p className="text-sm text-gray-400 py-10 text-center">No data yet.</p>
          )}
        </Card>

        <Card>
          <CardHeader><CardTitle>Course Popularity (Top 5)</CardTitle></CardHeader>
          {data?.popularCourses?.length ? (
            <div className="h-72">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={data.popularCourses} layout="vertical" margin={{ left: 24 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#F1F5F2" horizontal={false} />
                  <XAxis type="number" tick={{ fontSize: 12, fill: "#9CA3AF" }} axisLine={false} tickLine={false} />
                  <YAxis dataKey="code" type="category" tick={{ fontSize: 12, fill: "#374151" }} axisLine={false} tickLine={false} />
                  <Tooltip contentStyle={{ borderRadius: 12, border: "1px solid #F1F5F2", fontSize: 13 }} />
                  <Bar dataKey="currentEnrollment" fill="#10B981" radius={[0, 6, 6, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          ) : (
            <p className="text-sm text-gray-400 py-10 text-center">No data yet.</p>
          )}
        </Card>
      </div>
    </div>
  );
}
