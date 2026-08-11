import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Plus, Search, Trash2, UserCog } from "lucide-react";
import toast from "react-hot-toast";
import { Card } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import { Input, Select } from "@/components/ui/Input";
import { Modal } from "@/components/ui/Modal";
import { Skeleton } from "@/components/ui/Skeleton";
import { EmptyState } from "@/components/ui/EmptyState";
import { instructorService, departmentService } from "@/services/academicService";
import { apiErrorMessage } from "@/lib/api";
import { useDebounce } from "@/hooks/useDebounce";

const schema = z.object({
  name: z.string().min(2),
  email: z.string().email(),
  password: z.string().min(8),
  instructorNo: z.string().min(3),
  departmentId: z.string().min(1),
  office: z.string().optional(),
  phone: z.string().optional(),
});
type FormValues = z.infer<typeof schema>;

export default function AdminInstructorsPage() {
  const [search, setSearch] = useState("");
  const debouncedSearch = useDebounce(search, 350);
  const [modalOpen, setModalOpen] = useState(false);
  const queryClient = useQueryClient();

  const { data, isLoading } = useQuery({
    queryKey: ["instructors", debouncedSearch],
    queryFn: () => instructorService.list({ search: debouncedSearch || undefined, limit: 50 }),
  });
  const { data: departments } = useQuery({ queryKey: ["departments"], queryFn: departmentService.list });

  const { register, handleSubmit, reset, formState: { errors, isSubmitting } } = useForm<FormValues>({
    resolver: zodResolver(schema),
  });

  const createMutation = useMutation({
    mutationFn: (values: FormValues) => instructorService.create(values),
    onSuccess: () => {
      toast.success("Instructor added");
      queryClient.invalidateQueries({ queryKey: ["instructors"] });
      setModalOpen(false);
      reset();
    },
    onError: (err) => toast.error(apiErrorMessage(err, "Could not add instructor")),
  });

  const deleteMutation = useMutation({
    mutationFn: (id: string) => instructorService.remove(id),
    onSuccess: () => {
      toast.success("Instructor removed");
      queryClient.invalidateQueries({ queryKey: ["instructors"] });
    },
    onError: (err) => toast.error(apiErrorMessage(err, "Could not remove instructor")),
  });

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between flex-wrap gap-3">
        <div>
          <h1 className="font-display text-2xl font-bold text-ink">Instructors</h1>
          <p className="text-sm text-gray-500 mt-1">{data?.total ?? 0} instructors on staff</p>
        </div>
        <Button onClick={() => setModalOpen(true)}><Plus className="w-4 h-4" /> Add instructor</Button>
      </div>

      <div className="relative max-w-sm">
        <Search className="w-4 h-4 text-gray-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
        <Input placeholder="Search instructors…" className="pl-10" value={search} onChange={(e) => setSearch(e.target.value)} />
      </div>

      {isLoading ? (
        <Skeleton className="h-96" />
      ) : !data?.items.length ? (
        <EmptyState icon={UserCog} title="No instructors found" />
      ) : (
        <Card className="p-0 overflow-hidden overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="text-left text-xs text-gray-400 uppercase tracking-wide font-mono border-b border-gray-100">
                <th className="px-5 py-3 font-medium">Instructor</th>
                <th className="px-5 py-3 font-medium">No.</th>
                <th className="px-5 py-3 font-medium hidden md:table-cell">Department</th>
                <th className="px-5 py-3 font-medium hidden sm:table-cell">Office</th>
                <th className="px-5 py-3 font-medium text-right">Actions</th>
              </tr>
            </thead>
            <tbody>
              {data.items.map((i) => (
                <tr key={i.id} className="border-b border-gray-50 last:border-0">
                  <td className="px-5 py-3.5">
                    <p className="text-ink font-medium">{i.name}</p>
                    <p className="text-xs text-gray-400">{i.email}</p>
                  </td>
                  <td className="px-5 py-3.5 font-mono text-xs text-gray-500">{i.instructorNo}</td>
                  <td className="px-5 py-3.5 hidden md:table-cell text-gray-500">{i.department?.name}</td>
                  <td className="px-5 py-3.5 hidden sm:table-cell text-gray-500">{i.office ?? "—"}</td>
                  <td className="px-5 py-3.5 text-right">
                    <button
                      onClick={() => confirm(`Remove ${i.name}?`) && deleteMutation.mutate(i.id)}
                      className="p-1.5 rounded-lg hover:bg-red-50 text-red-500"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </Card>
      )}

      <Modal open={modalOpen} onClose={() => setModalOpen(false)} title="Add instructor">
        <form className="space-y-4" onSubmit={handleSubmit((values) => createMutation.mutate(values))}>
          <Input label="Full name" {...register("name")} error={errors.name?.message} />
          <Input label="Email" type="email" {...register("email")} error={errors.email?.message} />
          <Input label="Password" type="password" {...register("password")} error={errors.password?.message} />
          <Input label="Instructor No." {...register("instructorNo")} error={errors.instructorNo?.message} />
          <Select label="Department" {...register("departmentId")} error={errors.departmentId?.message} defaultValue="">
            <option value="" disabled>Select department</option>
            {departments?.map((d) => <option key={d.id} value={d.id}>{d.name}</option>)}
          </Select>
          <div className="grid grid-cols-2 gap-3">
            <Input label="Office (optional)" {...register("office")} />
            <Input label="Phone (optional)" {...register("phone")} />
          </div>
          <Button type="submit" className="w-full" isLoading={isSubmitting || createMutation.isPending}>
            Add instructor
          </Button>
        </form>
      </Modal>
    </div>
  );
}
