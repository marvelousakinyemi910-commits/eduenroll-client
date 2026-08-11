import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Link } from "react-router-dom";
import { Search, BookOpen, User2, MapPin, Clock } from "lucide-react";
import toast from "react-hot-toast";
import { Input, Select } from "@/components/ui/Input";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { SeatMeter } from "@/components/ui/SeatMeter";
import { Skeleton } from "@/components/ui/Skeleton";
import { EmptyState } from "@/components/ui/EmptyState";
import { courseService } from "@/services/courseService";
import { departmentService, semesterService } from "@/services/academicService";
import { registrationService } from "@/services/registrationService";
import { formatDays, formatTimeRange } from "@/lib/utils";
import { apiErrorMessage } from "@/lib/api";
import { useDebounce } from "@/hooks/useDebounce";

export default function CoursesPage() {
  const [search, setSearch] = useState("");
  const [departmentId, setDepartmentId] = useState("");
  const debouncedSearch = useDebounce(search, 350);
  const queryClient = useQueryClient();

  const { data: departments } = useQuery({ queryKey: ["departments"], queryFn: departmentService.list });
  const { data: activeSemester } = useQuery({ queryKey: ["semesters", "active"], queryFn: semesterService.active });

  const { data, isLoading } = useQuery({
    queryKey: ["courses", { search: debouncedSearch, departmentId, semesterId: activeSemester?.id }],
    queryFn: () =>
      courseService.list({
        search: debouncedSearch || undefined,
        departmentId: departmentId || undefined,
        semesterId: activeSemester?.id,
        limit: 30,
      }),
    enabled: !!activeSemester,
  });

  const registerMutation = useMutation({
    mutationFn: (courseId: string) => registrationService.register(courseId),
    onSuccess: (_data, courseId) => {
      const course = data?.items.find((c) => c.id === courseId);
      toast.success(`Registered for ${course?.code ?? "course"} — pending approval`);
      queryClient.invalidateQueries({ queryKey: ["courses"] });
      queryClient.invalidateQueries({ queryKey: ["registrations"] });
      queryClient.invalidateQueries({ queryKey: ["dashboard", "student"] });
    },
    onError: (err) => toast.error(apiErrorMessage(err, "Could not register for this course")),
  });

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-2xl font-bold text-ink">Course Catalogue</h1>
        <p className="text-sm text-gray-500 mt-1">
          {activeSemester ? `${activeSemester.name} · ${activeSemester.session}` : "No active semester"}
        </p>
      </div>

      <div className="flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1">
          <Search className="w-4 h-4 text-gray-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <Input
            placeholder="Search by course code or title…"
            className="pl-10"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
        <Select value={departmentId} onChange={(e) => setDepartmentId(e.target.value)} className="sm:w-56">
          <option value="">All departments</option>
          {departments?.map((d) => (
            <option key={d.id} value={d.id}>{d.name}</option>
          ))}
        </Select>
      </div>

      {isLoading ? (
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {Array.from({ length: 6 }).map((_, i) => <Skeleton key={i} className="h-48" />)}
        </div>
      ) : !data?.items.length ? (
        <EmptyState icon={BookOpen} title="No courses match your filters" description="Try a different search term or department." />
      ) : (
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {data.items.map((course) => (
            <Card key={course.id} className="flex flex-col animate-fade-up">
              <div className="flex items-start justify-between mb-2">
                <Link to={`/student/courses/${course.id}`} className="font-mono text-xs text-forest-700 font-semibold hover:underline">
                  {course.code}
                </Link>
                <span className="text-xs text-gray-400">{course.credits} cr</span>
              </div>
              <Link to={`/student/courses/${course.id}`}>
                <h3 className="font-display font-semibold text-ink leading-snug hover:text-forest-700">{course.title}</h3>
              </Link>
              <div className="mt-3 space-y-1.5 text-xs text-gray-500">
                <div className="flex items-center gap-1.5">
                  <User2 className="w-3.5 h-3.5" /> {course.instructor?.name ?? "Staff TBA"}
                </div>
                <div className="flex items-center gap-1.5">
                  <Clock className="w-3.5 h-3.5" /> {formatDays(course.scheduleDay)} · {formatTimeRange(course.scheduleStart, course.scheduleEnd)}
                </div>
                <div className="flex items-center gap-1.5">
                  <MapPin className="w-3.5 h-3.5" /> {course.venue ?? "TBA"}
                </div>
              </div>
              <div className="mt-4 pt-4 border-t border-gray-100 mt-auto">
                <SeatMeter current={course.currentEnrollment} max={course.maxStudents} />
                <Button
                  className="w-full mt-3"
                  size="sm"
                  disabled={course.currentEnrollment >= course.maxStudents}
                  isLoading={registerMutation.isPending && registerMutation.variables === course.id}
                  onClick={() => registerMutation.mutate(course.id)}
                >
                  {course.currentEnrollment >= course.maxStudents ? "Course full" : "Register"}
                </Button>
              </div>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
