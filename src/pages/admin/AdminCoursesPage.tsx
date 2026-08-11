import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Plus, Search, Trash2, BookOpen } from "lucide-react";
import toast from "react-hot-toast";
import { Card } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import { Input, Select, Textarea } from "@/components/ui/Input";
import { Modal } from "@/components/ui/Modal";
import { Skeleton } from "@/components/ui/Skeleton";
import { EmptyState } from "@/components/ui/EmptyState";
import { SeatMeter } from "@/components/ui/SeatMeter";
import { courseService } from "@/services/courseService";
import { departmentService, semesterService, instructorService } from "@/services/academicService";
import { apiErrorMessage } from "@/lib/api";
import { useDebounce } from "@/hooks/useDebounce";

const schema = z.object({
  code: z.string().min(3),
  title: z.string().min(3),
  description: z.string().optional(),
  credits: z.coerce.number().int().min(1).max(12),
  departmentId: z.string().min(1),
  semesterId: z.string().min(1),
  instructorId: z.string().optional(),
  scheduleDay: z.string().optional(),
  scheduleStart: z.string().optional(),
  scheduleEnd: z.string().optional(),
  venue: z.string().optional(),
  maxStudents: z.coerce.number().int().min(1),
});
type FormValues = z.infer<typeof schema>;

export default function AdminCoursesPage() {
  const [search, setSearch] = useState("");
  const debouncedSearch = useDebounce(search, 350);
  const [modalOpen, setModalOpen] = useState(false);
  const queryClient = useQueryClient();

  const { data, isLoading } = useQuery({
    queryKey: ["courses", "admin", debouncedSearch],
    queryFn: () => courseService.list({ search: debouncedSearch || undefined, limit: 50 }),
  });
  const { data: departments } = useQuery({ queryKey: ["departments"], queryFn: departmentService.list });
  const { data: semesters } = useQuery({ queryKey: ["semesters"], queryFn: semesterService.list });
  const { data: instructors } = useQuery({
    queryKey: ["instructors", "all"],
    queryFn: () => instructorService.list({ limit: 100 }),
  });

  const { register, handleSubmit, reset, formState: { errors, isSubmitting } } = useForm<FormValues>({
    resolver: zodResolver(schema),
  });

  const createMutation = useMutation({
    mutationFn: (values: FormValues) => courseService.create(values),
    onSuccess: () => {
      toast.success("Course created");
      queryClient.invalidateQueries({ queryKey: ["courses"] });
      setModalOpen(false);
      reset();
    },
    onError: (err) => toast.error(apiErrorMessage(err, "Could not create course")),
  });

  const deleteMutation = useMutation({
    mutationFn: (id: string) => courseService.remove(id),
    onSuccess: () => {
      toast.success("Course removed");
      queryClient.invalidateQueries({ queryKey: ["courses"] });
    },
    onError: (err) => toast.error(apiErrorMessage(err, "Could not remove course — check for active registrations")),
  });

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between flex-wrap gap-3">
        <div>
          <h1 className="font-display text-2xl font-bold text-ink">Courses</h1>
          <p className="text-sm text-gray-500 mt-1">{data?.total ?? 0} courses across all semesters</p>
        </div>
        <Button onClick={() => setModalOpen(true)}><Plus className="w-4 h-4" /> Add course</Button>
      </div>

      <div className="relative max-w-sm">
        <Search className="w-4 h-4 text-gray-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
        <Input placeholder="Search courses…" className="pl-10" value={search} onChange={(e) => setSearch(e.target.value)} />
      </div>

      {isLoading ? (
        <Skeleton className="h-96" />
      ) : !data?.items.length ? (
        <EmptyState icon={BookOpen} title="No courses found" />
      ) : (
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {data.items.map((c) => (
            <Card key={c.id}>
              <div className="flex items-start justify-between mb-2">
                <span className="font-mono text-xs text-forest-700 font-semibold">{c.code}</span>
                <button
                  onClick={() => confirm(`Remove ${c.code}?`) && deleteMutation.mutate(c.id)}
                  className="p-1 rounded-lg hover:bg-red-50 text-red-500"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>
              <p className="font-display font-semibold text-ink text-sm leading-snug">{c.title}</p>
              <p className="text-xs text-gray-500 mt-1">{c.department?.name} · {c.semester?.name}</p>
              <div className="mt-3">
                <SeatMeter current={c.currentEnrollment} max={c.maxStudents} />
              </div>
            </Card>
          ))}
        </div>
      )}

      <Modal open={modalOpen} onClose={() => setModalOpen(false)} title="Add course">
        <form className="space-y-4" onSubmit={handleSubmit((values) => createMutation.mutate(values))}>
          <div className="grid grid-cols-2 gap-3">
            <Input label="Course code" placeholder="CSC301" {...register("code")} error={errors.code?.message} />
            <Input label="Credits" type="number" {...register("credits")} error={errors.credits?.message} />
          </div>
          <Input label="Title" {...register("title")} error={errors.title?.message} />
          <Textarea label="Description (optional)" {...register("description")} />
          <Select label="Department" {...register("departmentId")} error={errors.departmentId?.message} defaultValue="">
            <option value="" disabled>Select department</option>
            {departments?.map((d) => <option key={d.id} value={d.id}>{d.name}</option>)}
          </Select>
          <Select label="Semester" {...register("semesterId")} error={errors.semesterId?.message} defaultValue="">
            <option value="" disabled>Select semester</option>
            {semesters?.map((s) => <option key={s.id} value={s.id}>{s.name} · {s.session}</option>)}
          </Select>
          <Select label="Instructor (optional)" {...register("instructorId")} defaultValue="">
            <option value="">Staff TBA</option>
            {instructors?.items.map((i) => <option key={i.id} value={i.id}>{i.name}</option>)}
          </Select>
          <div className="grid grid-cols-3 gap-3">
            <Input label="Days" placeholder="MON,WED" {...register("scheduleDay")} />
            <Input label="Start" placeholder="09:00" {...register("scheduleStart")} />
            <Input label="End" placeholder="10:30" {...register("scheduleEnd")} />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <Input label="Venue" {...register("venue")} />
            <Input label="Max students" type="number" {...register("maxStudents")} error={errors.maxStudents?.message} />
          </div>
          <Button type="submit" className="w-full" isLoading={isSubmitting || createMutation.isPending}>
            Create course
          </Button>
        </form>
      </Modal>
    </div>
  );
}
