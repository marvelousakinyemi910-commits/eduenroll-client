import { useParams, Link } from "react-router-dom";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { ArrowLeft, User2, MapPin, Clock, Building2, Layers } from "lucide-react";
import toast from "react-hot-toast";
import { Card } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import { Skeleton } from "@/components/ui/Skeleton";
import { SeatMeter } from "@/components/ui/SeatMeter";
import { courseService } from "@/services/courseService";
import { registrationService } from "@/services/registrationService";
import { formatDays, formatTimeRange } from "@/lib/utils";
import { apiErrorMessage } from "@/lib/api";

export default function CourseDetailsPage() {
  const { id } = useParams<{ id: string }>();
  const queryClient = useQueryClient();

  const { data: course, isLoading } = useQuery({
    queryKey: ["courses", id],
    queryFn: () => courseService.get(id!),
    enabled: !!id,
  });

  const registerMutation = useMutation({
    mutationFn: () => registrationService.register(id!),
    onSuccess: () => {
      toast.success(`Registered for ${course?.code} — pending approval`);
      queryClient.invalidateQueries({ queryKey: ["courses"] });
      queryClient.invalidateQueries({ queryKey: ["registrations"] });
      queryClient.invalidateQueries({ queryKey: ["dashboard", "student"] });
    },
    onError: (err) => toast.error(apiErrorMessage(err, "Could not register for this course")),
  });

  if (isLoading || !course) {
    return (
      <div className="space-y-4 max-w-2xl">
        <Skeleton className="h-6 w-32" />
        <Skeleton className="h-48" />
      </div>
    );
  }

  const full = course.currentEnrollment >= course.maxStudents;

  return (
    <div className="max-w-2xl space-y-5">
      <Link to="/student/courses" className="inline-flex items-center gap-1.5 text-sm text-gray-500 hover:text-ink">
        <ArrowLeft className="w-4 h-4" /> Back to catalogue
      </Link>

      <Card>
        <p className="font-mono text-xs text-forest-700 font-semibold">{course.code}</p>
        <h1 className="font-display text-2xl font-bold text-ink mt-1">{course.title}</h1>
        <p className="text-sm text-gray-500 mt-2 leading-relaxed">{course.description || "No description provided."}</p>

        <div className="grid sm:grid-cols-2 gap-4 mt-6 pt-6 border-t border-gray-100 text-sm">
          <div className="flex items-center gap-2 text-gray-600">
            <User2 className="w-4 h-4 text-forest-700" /> {course.instructor?.name ?? "Staff TBA"}
          </div>
          <div className="flex items-center gap-2 text-gray-600">
            <Building2 className="w-4 h-4 text-forest-700" /> {course.department?.name}
          </div>
          <div className="flex items-center gap-2 text-gray-600">
            <Clock className="w-4 h-4 text-forest-700" /> {formatDays(course.scheduleDay)} · {formatTimeRange(course.scheduleStart, course.scheduleEnd)}
          </div>
          <div className="flex items-center gap-2 text-gray-600">
            <MapPin className="w-4 h-4 text-forest-700" /> {course.venue ?? "TBA"}
          </div>
          <div className="flex items-center gap-2 text-gray-600">
            <Layers className="w-4 h-4 text-forest-700" /> {course.credits} credit{course.credits !== 1 ? "s" : ""}
          </div>
        </div>

        {!!course.prerequisites?.length && (
          <div className="mt-5 pt-5 border-t border-gray-100">
            <p className="text-xs text-gray-400 uppercase tracking-wide font-mono mb-2">Prerequisites</p>
            <div className="flex flex-wrap gap-2">
              {course.prerequisites.map((p) => (
                <span key={p.id} className="text-xs font-mono bg-mint text-forest-900 px-2.5 py-1 rounded-full">
                  {p.code}
                </span>
              ))}
            </div>
          </div>
        )}

        <div className="mt-6 pt-6 border-t border-gray-100">
          <SeatMeter current={course.currentEnrollment} max={course.maxStudents} />
          <Button
            className="w-full mt-4"
            disabled={full}
            isLoading={registerMutation.isPending}
            onClick={() => registerMutation.mutate()}
          >
            {full ? "Course full" : "Register for this course"}
          </Button>
        </div>
      </Card>
    </div>
  );
}
