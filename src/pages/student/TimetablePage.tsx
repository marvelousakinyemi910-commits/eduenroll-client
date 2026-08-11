import { useQuery } from "@tanstack/react-query";
import { CalendarDays } from "lucide-react";
import { Card } from "@/components/ui/Card";
import { Skeleton } from "@/components/ui/Skeleton";
import { EmptyState } from "@/components/ui/EmptyState";
import { registrationService } from "@/services/registrationService";
import { semesterService } from "@/services/academicService";

const DAYS = ["MON", "TUE", "WED", "THU", "FRI"];
const DAY_LABELS: Record<string, string> = { MON: "Monday", TUE: "Tuesday", WED: "Wednesday", THU: "Thursday", FRI: "Friday" };

export default function TimetablePage() {
  const { data: activeSemester } = useQuery({ queryKey: ["semesters", "active"], queryFn: semesterService.active });
  const { data, isLoading } = useQuery({
    queryKey: ["timetable", activeSemester?.id],
    queryFn: () => registrationService.myTimetable(activeSemester!.id),
    enabled: !!activeSemester,
  });

  const byDay = (day: string) =>
    (data ?? [])
      .filter((entry) => entry.day?.split(",").map((d) => d.trim()).includes(day))
      .sort((a, b) => (a.start ?? "").localeCompare(b.start ?? ""));

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-2xl font-bold text-ink">Timetable</h1>
        <p className="text-sm text-gray-500 mt-1">Your approved courses for this week.</p>
      </div>

      {isLoading ? (
        <div className="grid sm:grid-cols-2 lg:grid-cols-5 gap-4">
          {Array.from({ length: 5 }).map((_, i) => <Skeleton key={i} className="h-40" />)}
        </div>
      ) : !data?.length ? (
        <EmptyState icon={CalendarDays} title="No approved courses yet" description="Once an admin approves your registrations, they'll show up here." />
      ) : (
        <div className="grid sm:grid-cols-2 lg:grid-cols-5 gap-4">
          {DAYS.map((day) => (
            <Card key={day} className="min-h-[140px]">
              <p className="font-display font-semibold text-sm text-ink mb-3">{DAY_LABELS[day]}</p>
              <div className="space-y-2.5">
                {byDay(day).length ? (
                  byDay(day).map((entry) => (
                    <div key={entry.courseCode + entry.start} className="rounded-lg bg-mint p-2.5">
                      <p className="font-mono text-xs text-forest-900 font-semibold">{entry.courseCode}</p>
                      <p className="text-xs text-forest-700 mt-0.5">{entry.start}–{entry.end}</p>
                      <p className="text-xs text-gray-500 mt-0.5">{entry.venue ?? "TBA"}</p>
                    </div>
                  ))
                ) : (
                  <p className="text-xs text-gray-300">No classes</p>
                )}
              </div>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
