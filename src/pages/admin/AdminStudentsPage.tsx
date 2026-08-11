import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Plus, Search, Trash2, Pencil, Users } from "lucide-react";
import toast from "react-hot-toast";
import { Card } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import { Input, Select } from "@/components/ui/Input";
import { Modal } from "@/components/ui/Modal";
import { Skeleton } from "@/components/ui/Skeleton";
import { EmptyState } from "@/components/ui/EmptyState";
import { studentService, departmentService } from "@/services/academicService";
import { apiErrorMessage } from "@/lib/api";
import { useDebounce } from "@/hooks/useDebounce";
import { Student } from "@/types";

const createSchema = z.object({
  fullName: z.string().min(2),
  email: z.string().email(),
  password: z.string().min(8),
  studentNo: z.string().min(3),
  departmentId: z.string().min(1),
  faculty: z.string().min(1),
  level: z.coerce.number().int().min(100).max(700),
  phone: z.string().optional(),
});
type CreateValues = z.infer<typeof createSchema>;

export default function AdminStudentsPage() {
  const [search, setSearch] = useState("");
  const debouncedSearch = useDebounce(search, 350);
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<Student | null>(null);
  const queryClient = useQueryClient();

  const { data, isLoading } = useQuery({
    queryKey: ["students", debouncedSearch],
    queryFn: () => studentService.list({ search: debouncedSearch || undefined, limit: 50 }),
  });
  const { data: departments } = useQuery({ queryKey: ["departments"], queryFn: departmentService.list });

  const { register, handleSubmit, reset, formState: { errors, isSubmitting } } = useForm<CreateValues>({
    resolver: zodResolver(createSchema),
  });

  const createMutation = useMutation({
    mutationFn: (values: CreateValues) => studentService.create(values),
    onSuccess: () => {
      toast.success("Student created");
      queryClient.invalidateQueries({ queryKey: ["students"] });
      setModalOpen(false);
      reset();
    },
    onError: (err) => toast.error(apiErrorMessage(err, "Could not create student")),
  });

  const updateMutation = useMutation({
    mutationFn: ({ id, values }: { id: string; values: Partial<Student> }) => studentService.update(id, values),
    onSuccess: () => {
      toast.success("Student updated");
      queryClient.invalidateQueries({ queryKey: ["students"] });
      setEditing(null);
    },
    onError: (err) => toast.error(apiErrorMessage(err, "Could not update student")),
  });

  const deleteMutation = useMutation({
    mutationFn: (id: string) => studentService.remove(id),
    onSuccess: () => {
      toast.success("Student removed");
      queryClient.invalidateQueries({ queryKey: ["students"] });
    },
    onError: (err) => toast.error(apiErrorMessage(err, "Could not remove student")),
  });

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between flex-wrap gap-3">
        <div>
          <h1 className="font-display text-2xl font-bold text-ink">Students</h1>
          <p className="text-sm text-gray-500 mt-1">{data?.total ?? 0} enrolled students</p>
        </div>
        <Button onClick={() => setModalOpen(true)}>
          <Plus className="w-4 h-4" /> Add student
        </Button>
      </div>

      <div className="relative max-w-sm">
        <Search className="w-4 h-4 text-gray-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
        <Input placeholder="Search students…" className="pl-10" value={search} onChange={(e) => setSearch(e.target.value)} />
      </div>

      {isLoading ? (
        <Skeleton className="h-96" />
      ) : !data?.items.length ? (
        <EmptyState icon={Users} title="No students found" />
      ) : (
        <Card className="p-0 overflow-hidden overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="text-left text-xs text-gray-400 uppercase tracking-wide font-mono border-b border-gray-100">
                <th className="px-5 py-3 font-medium">Student</th>
                <th className="px-5 py-3 font-medium">No.</th>
                <th className="px-5 py-3 font-medium hidden md:table-cell">Department</th>
                <th className="px-5 py-3 font-medium hidden sm:table-cell">Level</th>
                <th className="px-5 py-3 font-medium text-right">Actions</th>
              </tr>
            </thead>
            <tbody>
              {data.items.map((s) => (
                <tr key={s.id} className="border-b border-gray-50 last:border-0">
                  <td className="px-5 py-3.5">
                    <p className="text-ink font-medium">{s.fullName}</p>
                    <p className="text-xs text-gray-400">{s.email}</p>
                  </td>
                  <td className="px-5 py-3.5 font-mono text-xs text-gray-500">{s.studentNo}</td>
                  <td className="px-5 py-3.5 hidden md:table-cell text-gray-500">{s.department?.name}</td>
                  <td className="px-5 py-3.5 hidden sm:table-cell text-gray-500">{s.level}</td>
                  <td className="px-5 py-3.5 text-right space-x-1">
                    <button onClick={() => setEditing(s)} className="p-1.5 rounded-lg hover:bg-gray-100 text-gray-500">
                      <Pencil className="w-4 h-4" />
                    </button>
                    <button
                      onClick={() => confirm(`Remove ${s.fullName}?`) && deleteMutation.mutate(s.id)}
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

      <Modal open={modalOpen} onClose={() => setModalOpen(false)} title="Add student">
        <form
          className="space-y-4"
          onSubmit={handleSubmit((values) => createMutation.mutate(values))}
        >
          <Input label="Full name" {...register("fullName")} error={errors.fullName?.message} />
          <Input label="Email" type="email" {...register("email")} error={errors.email?.message} />
          <Input label="Password" type="password" {...register("password")} error={errors.password?.message} />
          <Input label="Student No." {...register("studentNo")} error={errors.studentNo?.message} />
          <Select label="Department" {...register("departmentId")} error={errors.departmentId?.message} defaultValue="">
            <option value="" disabled>Select department</option>
            {departments?.map((d) => <option key={d.id} value={d.id}>{d.name}</option>)}
          </Select>
          <div className="grid grid-cols-2 gap-3">
            <Input label="Faculty" {...register("faculty")} error={errors.faculty?.message} />
            <Select label="Level" {...register("level")} defaultValue="100">
              {[100, 200, 300, 400, 500].map((lvl) => <option key={lvl} value={lvl}>{lvl}</option>)}
            </Select>
          </div>
          <Input label="Phone (optional)" {...register("phone")} />
          <Button type="submit" className="w-full" isLoading={isSubmitting || createMutation.isPending}>
            Create student
          </Button>
        </form>
      </Modal>

      <Modal open={!!editing} onClose={() => setEditing(null)} title="Edit student">
        {editing && (
          <EditStudentForm
            student={editing}
            departments={departments ?? []}
            onSubmit={(values) => updateMutation.mutate({ id: editing.id, values })}
            isSubmitting={updateMutation.isPending}
          />
        )}
      </Modal>
    </div>
  );
}

function EditStudentForm({
  student,
  departments,
  onSubmit,
  isSubmitting,
}: {
  student: Student;
  departments: { id: string; name: string }[];
  onSubmit: (values: Partial<Student>) => void;
  isSubmitting: boolean;
}) {
  const [fullName, setFullName] = useState(student.fullName);
  const [departmentId, setDepartmentId] = useState(student.departmentId);
  const [level, setLevel] = useState(student.level);
  const [phone, setPhone] = useState(student.phone ?? "");

  return (
    <form
      className="space-y-4"
      onSubmit={(e) => {
        e.preventDefault();
        onSubmit({ fullName, departmentId, level, phone });
      }}
    >
      <Input label="Full name" value={fullName} onChange={(e) => setFullName(e.target.value)} />
      <Select label="Department" value={departmentId} onChange={(e) => setDepartmentId(e.target.value)}>
        {departments.map((d) => <option key={d.id} value={d.id}>{d.name}</option>)}
      </Select>
      <Select label="Level" value={level} onChange={(e) => setLevel(Number(e.target.value))}>
        {[100, 200, 300, 400, 500].map((lvl) => <option key={lvl} value={lvl}>{lvl}</option>)}
      </Select>
      <Input label="Phone" value={phone} onChange={(e) => setPhone(e.target.value)} />
      <Button type="submit" className="w-full" isLoading={isSubmitting}>Save changes</Button>
    </form>
  );
}
