import { useQuery } from "@tanstack/react-query";
import { GraduationCap } from "lucide-react";
import { Card } from "@/components/ui/Card";
import { Skeleton } from "@/components/ui/Skeleton";
import { EmptyState } from "@/components/ui/EmptyState";
import { studentService } from "@/services/academicService";

export default function TranscriptPage() {
  const { data, isLoading } = useQuery({ queryKey: ["transcript", "me"], queryFn: studentService.myTranscript });

  if (isLoading) {
    return (
      <div className="space-y-4">
        <Skeleton className="h-8 w-48" />
        <Skeleton className="h-64" />
      </div>
    );
  }

  if (!data?.semesters.length) {
    return (
      <EmptyState
        icon={GraduationCap}
        title="No graded semesters yet"
        description="Your transcript will populate once grades are released for a completed semester."
      />
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between flex-wrap gap-4">
        <div>
          <h1 className="font-display text-2xl font-bold text-ink">Transcript</h1>
          <p className="text-sm text-gray-500 mt-1">{data.totalCredits} total credits earned</p>
        </div>
        <Card className="px-5 py-3 flex items-center gap-3">
          <span className="text-xs text-gray-400 uppercase tracking-wide font-mono">CGPA</span>
          <span className="font-display text-2xl font-bold text-forest-700">{data.cgpa.toFixed(2)}</span>
        </Card>
      </div>

      <div className="space-y-5">
        {data.semesters.map((sem) => (
          <Card key={sem.semester + sem.session} className="p-0 overflow-hidden">
            <div className="flex items-center justify-between px-5 py-4 border-b border-gray-100 bg-mint/40">
              <div>
                <p className="font-display font-semibold text-ink">{sem.semester}</p>
                <p className="text-xs text-gray-500">{sem.session}</p>
              </div>
              <div className="text-right">
                <p className="text-xs text-gray-400 uppercase tracking-wide font-mono">GPA</p>
                <p className="font-display font-bold text-forest-700">{sem.gpa.toFixed(2)}</p>
              </div>
            </div>
            <table className="w-full text-sm">
              <thead>
                <tr className="text-left text-xs text-gray-400 uppercase tracking-wide font-mono">
                  <th className="px-5 py-2.5 font-medium">Course</th>
                  <th className="px-5 py-2.5 font-medium">Credits</th>
                  <th className="px-5 py-2.5 font-medium">Grade</th>
                </tr>
              </thead>
              <tbody>
                {sem.courses.map((c) => (
                  <tr key={c.courseCode} className="border-t border-gray-50">
                    <td className="px-5 py-2.5">
                      <span className="font-mono text-xs text-forest-700 font-semibold mr-2">{c.courseCode}</span>
                      <span className="text-ink">{c.courseTitle}</span>
                    </td>
                    <td className="px-5 py-2.5 text-gray-500">{c.credits}</td>
                    <td className="px-5 py-2.5 font-semibold text-ink">{c.grade}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </Card>
        ))}
      </div>
    </div>
  );
}
