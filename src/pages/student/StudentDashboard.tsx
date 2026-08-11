import { useQuery } from "@tanstack/react-query";
import { Link } from "react-router-dom";
import { BookOpen, CreditCard, TrendingUp, CalendarClock, ArrowRight } from "lucide-react";
import { LineChart, Line, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid } from "recharts";
import { Card, CardHeader, CardTitle } from "@/components/ui/Card";
import { Skeleton } from "@/components/ui/Skeleton";
import { dashboardService } from "@/services/academicService";
import { StudentDashboardData } from "@/types";
import { useAuth } from "@/context/AuthContext";
import { formatDate } from "@/lib/utils";

const stat = (icon: React.ReactNode, label: string, value: React.ReactNode) => (
  <Card className="flex items-center gap-4">
    <div className="w-11 h-11 rounded-xl bg-mint flex items-center justify-center shrink-0">{icon}</div>
    <div>
      <p className="text-xs text-gray-400 font-mono uppercase tracking-wide">{label}</p>
      <p className="font-display text-xl font-bold text-ink">{value}</p>
    </div>
  </Card>
);

export default function StudentDashboard() {
  const { user } = useAuth();
  const { data, isLoading } = useQuery<StudentDashboardData>({
    queryKey: ["dashboard", "student"],
    queryFn: dashboardService.student,
  });

  const firstName = (user?.student?.fullName ?? "").split(" ")[0];

  if (isLoading) {
    return (
      <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {Array.from({ length: 4 }).map((_, i) => (
          <Skeleton key={i} className="h-24" />
        ))}
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between flex-wrap gap-3">
        <div>
          <h1 className="font-display text-2xl font-bold text-ink">Welcome back{firstName ? `, ${firstName}` : ""}</h1>
          <p className="text-sm text-gray-500 mt-1">
            {data?.activeSemester
              ? `${data.activeSemester.name} · ${data.activeSemester.session}`
              : "No active semester right now"}
          </p>
        </div>
        <Link to="/student/courses" className="text-sm font-medium text-forest-700 flex items-center gap-1 hover:underline">
          Browse courses <ArrowRight className="w-3.5 h-3.5" />
        </Link>
      </div>

      <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {stat(<BookOpen className="w-5 h-5 text-forest-700" />, "Registered Courses", data?.registeredCourses ?? 0)}
        {stat(<CreditCard className="w-5 h-5 text-forest-700" />, "Current Credits", data?.currentCredits ?? 0)}
        {stat(<TrendingUp className="w-5 h-5 text-forest-700" />, "CGPA", (data?.cgpa ?? 0).toFixed(2))}
        {stat(
          <CalendarClock className="w-5 h-5 text-forest-700" />,
          "Reg. Deadline",
          data?.activeSemester ? formatDate(data.activeSemester.registrationEnd) : "—"
        )}
      </div>

      <Card>
        <CardHeader>
          <CardTitle>GPA Trend</CardTitle>
        </CardHeader>
        {data?.gpaTrend?.length ? (
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={data.gpaTrend}>
                <CartesianGrid strokeDasharray="3 3" stroke="#F1F5F2" />
                <XAxis dataKey="semester" tick={{ fontSize: 12, fill: "#9CA3AF" }} axisLine={false} tickLine={false} />
                <YAxis domain={[0, 5]} tick={{ fontSize: 12, fill: "#9CA3AF" }} axisLine={false} tickLine={false} />
                <Tooltip contentStyle={{ borderRadius: 12, border: "1px solid #F1F5F2", fontSize: 13 }} />
                <Line type="monotone" dataKey="gpa" stroke="#14532D" strokeWidth={2.5} dot={{ r: 4, fill: "#10B981" }} />
              </LineChart>
            </ResponsiveContainer>
          </div>
        ) : (
          <p className="text-sm text-gray-400 py-10 text-center">No graded semesters yet — your trend will appear here.</p>
        )}
      </Card>
    </div>
  );
}
