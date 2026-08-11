import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { ClipboardList } from "lucide-react";
import toast from "react-hot-toast";
import { Card } from "@/components/ui/Card";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { Skeleton } from "@/components/ui/Skeleton";
import { EmptyState } from "@/components/ui/EmptyState";
import { registrationService } from "@/services/registrationService";
import { apiErrorMessage } from "@/lib/api";
import { formatDate } from "@/lib/utils";

export default function RegistrationsPage() {
  const queryClient = useQueryClient();

  const { data, isLoading } = useQuery({
    queryKey: ["registrations", "student"],
    queryFn: () => registrationService.myRegistrations(),
  });

  const dropMutation = useMutation({
    mutationFn: (id: string) => registrationService.drop(id),
    onSuccess: () => {
      toast.success("Course dropped");
      queryClient.invalidateQueries({ queryKey: ["registrations"] });
      queryClient.invalidateQueries({ queryKey: ["dashboard", "student"] });
      queryClient.invalidateQueries({ queryKey: ["courses"] });
    },
    onError: (err) => toast.error(apiErrorMessage(err, "Could not drop this course")),
  });

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-2xl font-bold text-ink">My Registrations</h1>
        <p className="text-sm text-gray-500 mt-1">Everything you've registered for this term.</p>
      </div>

      {isLoading ? (
        <div className="space-y-3">
          {Array.from({ length: 3 }).map((_, i) => <Skeleton key={i} className="h-20" />)}
        </div>
      ) : !data?.length ? (
        <EmptyState icon={ClipboardList} title="No registrations yet" description="Browse the course catalogue to get started." />
      ) : (
        <Card className="p-0 overflow-hidden">
          <table className="w-full text-sm">
            <thead>
              <tr className="text-left text-xs text-gray-400 uppercase tracking-wide font-mono border-b border-gray-100">
                <th className="px-5 py-3 font-medium">Course</th>
                <th className="px-5 py-3 font-medium hidden sm:table-cell">Credits</th>
                <th className="px-5 py-3 font-medium hidden md:table-cell">Registered</th>
                <th className="px-5 py-3 font-medium">Status</th>
                <th className="px-5 py-3 font-medium text-right">Action</th>
              </tr>
            </thead>
            <tbody>
              {data.map((reg) => (
                <tr key={reg.id} className="border-b border-gray-50 last:border-0">
                  <td className="px-5 py-3.5">
                    <p className="font-mono text-xs text-forest-700 font-semibold">{reg.course.code}</p>
                    <p className="text-ink font-medium">{reg.course.title}</p>
                  </td>
                  <td className="px-5 py-3.5 hidden sm:table-cell text-gray-500">{reg.course.credits}</td>
                  <td className="px-5 py-3.5 hidden md:table-cell text-gray-500">{formatDate(reg.registeredAt)}</td>
                  <td className="px-5 py-3.5">
                    <Badge status={reg.status}>{reg.status}</Badge>
                  </td>
                  <td className="px-5 py-3.5 text-right">
                    {(reg.status === "PENDING" || reg.status === "APPROVED") && (
                      <Button
                        size="sm"
                        variant="outline"
                        isLoading={dropMutation.isPending && dropMutation.variables === reg.id}
                        onClick={() => dropMutation.mutate(reg.id)}
                      >
                        Drop
                      </Button>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </Card>
      )}
    </div>
  );
}
