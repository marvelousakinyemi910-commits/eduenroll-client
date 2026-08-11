import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Plus, CalendarRange, Lock, CheckCircle2 } from "lucide-react";
import toast from "react-hot-toast";
import { Card } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { Modal } from "@/components/ui/Modal";
import { Skeleton } from "@/components/ui/Skeleton";
import { EmptyState } from "@/components/ui/EmptyState";
import { Badge } from "@/components/ui/Badge";
import { semesterService } from "@/services/academicService";
import { apiErrorMessage } from "@/lib/api";
import { formatDate } from "@/lib/utils";

const schema = z.object({
  name: z.string().min(2),
  session: z.string().min(4),
  registrationStart: z.string().min(1),
  registrationEnd: z.string().min(1),
  isActive: z.boolean().optional(),
});
type FormValues = z.infer<typeof schema>;

export default function AdminSemestersPage() {
  const [modalOpen, setModalOpen] = useState(false);
  const queryClient = useQueryClient();
  const { data, isLoading } = useQuery({ queryKey: ["semesters"], queryFn: semesterService.list });

  const { register, handleSubmit, reset, formState: { errors, isSubmitting } } = useForm<FormValues>({
    resolver: zodResolver(schema),
  });

  const createMutation = useMutation({
    mutationFn: (values: FormValues) =>
      semesterService.create({
        ...values,
        registrationStart: new Date(values.registrationStart).toISOString(),
        registrationEnd: new Date(values.registrationEnd).toISOString(),
      }),
    onSuccess: () => {
      toast.success("Semester created");
      queryClient.invalidateQueries({ queryKey: ["semesters"] });
      setModalOpen(false);
      reset();
    },
    onError: (err) => toast.error(apiErrorMessage(err, "Could not create semester")),
  });

  const closeMutation = useMutation({
    mutationFn: (id: string) => semesterService.closeRegistration(id),
    onSuccess: () => {
      toast.success("Registration closed");
      queryClient.invalidateQueries({ queryKey: ["semesters"] });
    },
    onError: (err) => toast.error(apiErrorMessage(err)),
  });

  const activateMutation = useMutation({
    mutationFn: (id: string) => semesterService.update(id, { isActive: true }),
    onSuccess: () => {
      toast.success("Semester activated");
      queryClient.invalidateQueries({ queryKey: ["semesters"] });
    },
    onError: (err) => toast.error(apiErrorMessage(err)),
  });

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between flex-wrap gap-3">
        <div>
          <h1 className="font-display text-2xl font-bold text-ink">Semesters</h1>
          <p className="text-sm text-gray-500 mt-1">Only one semester can be active at a time.</p>
        </div>
        <Button onClick={() => setModalOpen(true)}><Plus className="w-4 h-4" /> Add semester</Button>
      </div>

      {isLoading ? (
        <Skeleton className="h-64" />
      ) : !data?.length ? (
        <EmptyState icon={CalendarRange} title="No semesters yet" />
      ) : (
        <div className="grid sm:grid-cols-2 gap-4">
          {data.map((s) => (
            <Card key={s.id}>
              <div className="flex items-start justify-between">
                <div>
                  <p className="font-display font-semibold text-ink">{s.name}</p>
                  <p className="text-xs text-gray-500">{s.session}</p>
                </div>
                {s.isActive ? <Badge status="APPROVED">Active</Badge> : <Badge>Inactive</Badge>}
              </div>
              <p className="text-xs text-gray-500 mt-3">
                Registration: {formatDate(s.registrationStart)} → {formatDate(s.registrationEnd)}
              </p>
              <div className="flex gap-2 mt-4">
                {!s.isActive && (
                  <Button size="sm" variant="outline" onClick={() => activateMutation.mutate(s.id)}>
                    <CheckCircle2 className="w-3.5 h-3.5" /> Activate
                  </Button>
                )}
                <Button size="sm" variant="ghost" onClick={() => closeMutation.mutate(s.id)}>
                  <Lock className="w-3.5 h-3.5" /> Close registration
                </Button>
              </div>
            </Card>
          ))}
        </div>
      )}

      <Modal open={modalOpen} onClose={() => setModalOpen(false)} title="Add semester">
        <form className="space-y-4" onSubmit={handleSubmit((values) => createMutation.mutate(values))}>
          <Input label="Name" placeholder="First Semester" {...register("name")} error={errors.name?.message} />
          <Input label="Session" placeholder="2025/2026" {...register("session")} error={errors.session?.message} />
          <Input label="Registration start" type="datetime-local" {...register("registrationStart")} error={errors.registrationStart?.message} />
          <Input label="Registration end" type="datetime-local" {...register("registrationEnd")} error={errors.registrationEnd?.message} />
          <label className="flex items-center gap-2 text-sm text-gray-600">
            <input type="checkbox" {...register("isActive")} className="rounded border-gray-300 text-forest-700 focus:ring-emerald" />
            Set as active semester
          </label>
          <Button type="submit" className="w-full" isLoading={isSubmitting || createMutation.isPending}>
            Create semester
          </Button>
        </form>
      </Modal>
    </div>
  );
}
