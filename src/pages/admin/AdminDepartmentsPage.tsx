import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Plus, Trash2, Building2 } from "lucide-react";
import toast from "react-hot-toast";
import { Card } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { Modal } from "@/components/ui/Modal";
import { Skeleton } from "@/components/ui/Skeleton";
import { EmptyState } from "@/components/ui/EmptyState";
import { departmentService } from "@/services/academicService";
import { apiErrorMessage } from "@/lib/api";

const schema = z.object({
  name: z.string().min(2),
  code: z.string().min(2).max(10),
  faculty: z.string().min(2),
});
type FormValues = z.infer<typeof schema>;

export default function AdminDepartmentsPage() {
  const [modalOpen, setModalOpen] = useState(false);
  const queryClient = useQueryClient();
  const { data, isLoading } = useQuery({ queryKey: ["departments"], queryFn: departmentService.list });

  const { register, handleSubmit, reset, formState: { errors, isSubmitting } } = useForm<FormValues>({
    resolver: zodResolver(schema),
  });

  const createMutation = useMutation({
    mutationFn: (values: FormValues) => departmentService.create(values),
    onSuccess: () => {
      toast.success("Department created");
      queryClient.invalidateQueries({ queryKey: ["departments"] });
      setModalOpen(false);
      reset();
    },
    onError: (err) => toast.error(apiErrorMessage(err, "Could not create department")),
  });

  const deleteMutation = useMutation({
    mutationFn: (id: string) => departmentService.remove(id),
    onSuccess: () => {
      toast.success("Department removed");
      queryClient.invalidateQueries({ queryKey: ["departments"] });
    },
    onError: (err) => toast.error(apiErrorMessage(err, "Could not remove department")),
  });

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between flex-wrap gap-3">
        <div>
          <h1 className="font-display text-2xl font-bold text-ink">Departments</h1>
          <p className="text-sm text-gray-500 mt-1">{data?.length ?? 0} departments</p>
        </div>
        <Button onClick={() => setModalOpen(true)}><Plus className="w-4 h-4" /> Add department</Button>
      </div>

      {isLoading ? (
        <Skeleton className="h-64" />
      ) : !data?.length ? (
        <EmptyState icon={Building2} title="No departments yet" />
      ) : (
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {data.map((d) => (
            <Card key={d.id} className="flex items-start justify-between">
              <div>
                <p className="font-mono text-xs text-forest-700 font-semibold">{d.code}</p>
                <p className="font-display font-semibold text-ink mt-1">{d.name}</p>
                <p className="text-xs text-gray-500 mt-1">{d.faculty}</p>
              </div>
              <button
                onClick={() => confirm(`Remove ${d.name}?`) && deleteMutation.mutate(d.id)}
                className="p-1.5 rounded-lg hover:bg-red-50 text-red-500"
              >
                <Trash2 className="w-4 h-4" />
              </button>
            </Card>
          ))}
        </div>
      )}

      <Modal open={modalOpen} onClose={() => setModalOpen(false)} title="Add department">
        <form className="space-y-4" onSubmit={handleSubmit((values) => createMutation.mutate(values))}>
          <Input label="Department name" placeholder="Computer Science" {...register("name")} error={errors.name?.message} />
          <Input label="Code" placeholder="CSC" {...register("code")} error={errors.code?.message} />
          <Input label="Faculty" placeholder="Faculty of Science" {...register("faculty")} error={errors.faculty?.message} />
          <Button type="submit" className="w-full" isLoading={isSubmitting || createMutation.isPending}>
            Create department
          </Button>
        </form>
      </Modal>
    </div>
  );
}
