import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { ClipboardList, Check, X, Award } from "lucide-react";
import toast from "react-hot-toast";
import { Card } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import { Badge } from "@/components/ui/Badge";
import { Select } from "@/components/ui/Input";
import { Modal } from "@/components/ui/Modal";
import { Skeleton } from "@/components/ui/Skeleton";
import { EmptyState } from "@/components/ui/EmptyState";
import { courseService } from "@/services/courseService";
import { registrationService } from "@/services/registrationService";
import { gradeService } from "@/services/academicService";
import { apiErrorMessage } from "@/lib/api";
import { GradeLetter } from "@/types";

export default function AdminRegistrationsPage() {
  const [courseId, setCourseId] = useState("");
  const [gradingId, setGradingId] = useState<string | null>(null);
  const queryClient = useQueryClient();

  const { data: courses } = useQuery({ queryKey: ["courses", "all"], queryFn: () => courseService.list({ limit: 100 }) });
  const { data: registrations, isLoading } = useQuery({
    queryKey: ["registrations", "course", courseId],
    queryFn: () => registrationService.forCourse(courseId),
    enabled: !!courseId,
  });

  const statusMutation = useMutation({
    mutationFn: ({ id, status }: { id: string; status: "APPROVED" | "REJECTED" }) =>
      registrationService.updateStatus(id, status),
    onSuccess: () => {
      toast.success("Registration updated");
      queryClient.invalidateQueries({ queryKey: ["registrations", "course", courseId] });
    },
    onError: (err) => toast.error(apiErrorMessage(err)),
  });

  const gradeMutation = useMutation({
    mutationFn: ({ id, letter }: { id: string; letter: GradeLetter }) => gradeService.assign(id, letter),
    onSuccess: () => {
      toast.success("Grade assigned");
      queryClient.invalidateQueries({ queryKey: ["registrations", "course", courseId] });
      setGradingId(null);
    },
    onError: (err) => toast.error(apiErrorMessage(err, "Could not assign grade")),
  });

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-2xl font-bold text-ink">Registrations</h1>
        <p className="text-sm text-gray-500 mt-1">Approve, reject, or grade registrations for a course.</p>
      </div>

      <Select value={courseId} onChange={(e) => setCourseId(e.target.value)} className="max-w-sm">
        <option value="">Select a course…</option>
        {courses?.items.map((c) => <option key={c.id} value={c.id}>{c.code} — {c.title}</option>)}
      </Select>

      {!courseId ? (
        <EmptyState icon={ClipboardList} title="Choose a course" description="Select a course above to view and manage its roster." />
      ) : isLoading ? (
        <Skeleton className="h-64" />
      ) : !registrations?.length ? (
        <EmptyState icon={ClipboardList} title="No registrations yet for this course" />
      ) : (
        <Card className="p-0 overflow-hidden overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="text-left text-xs text-gray-400 uppercase tracking-wide font-mono border-b border-gray-100">
                <th className="px-5 py-3 font-medium">Student</th>
                <th className="px-5 py-3 font-medium">Status</th>
                <th className="px-5 py-3 font-medium">Grade</th>
                <th className="px-5 py-3 font-medium text-right">Actions</th>
              </tr>
            </thead>
            <tbody>
              {registrations.map((r) => (
                <tr key={r.id} className="border-b border-gray-50 last:border-0">
                  <td className="px-5 py-3.5">
                    <p className="text-ink font-medium">{r.student?.fullName}</p>
                    <p className="text-xs text-gray-400 font-mono">{r.student?.studentNo}</p>
                  </td>
                  <td className="px-5 py-3.5"><Badge status={r.status}>{r.status}</Badge></td>
                  <td className="px-5 py-3.5 font-semibold text-ink">{r.grade?.letter ?? "—"}</td>
                  <td className="px-5 py-3.5 text-right space-x-1">
                    {r.status === "PENDING" && (
                      <>
                        <Button size="sm" variant="outline" onClick={() => statusMutation.mutate({ id: r.id, status: "APPROVED" })}>
                          <Check className="w-3.5 h-3.5" /> Approve
                        </Button>
                        <Button size="sm" variant="ghost" onClick={() => statusMutation.mutate({ id: r.id, status: "REJECTED" })}>
                          <X className="w-3.5 h-3.5" /> Reject
                        </Button>
                      </>
                    )}
                    {r.status === "APPROVED" && (
                      <Button size="sm" variant="outline" onClick={() => setGradingId(r.id)}>
                        <Award className="w-3.5 h-3.5" /> Grade
                      </Button>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </Card>
      )}

      <Modal open={!!gradingId} onClose={() => setGradingId(null)} title="Assign grade">
        <div className="grid grid-cols-3 gap-2">
          {(["A", "B", "C", "D", "E", "F"] as GradeLetter[]).map((letter) => (
            <Button
              key={letter}
              variant="outline"
              isLoading={gradeMutation.isPending && gradeMutation.variables?.letter === letter}
              onClick={() => gradingId && gradeMutation.mutate({ id: gradingId, letter })}
            >
              {letter}
            </Button>
          ))}
        </div>
      </Modal>
    </div>
  );
}
