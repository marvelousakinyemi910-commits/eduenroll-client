import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Link, useNavigate } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import { GraduationCap } from "lucide-react";
import toast from "react-hot-toast";
import { Input, Select } from "@/components/ui/Input";
import { Button } from "@/components/ui/Button";
import { useAuth } from "@/context/AuthContext";
import { departmentService } from "@/services/academicService";
import { apiErrorMessage } from "@/lib/api";

const schema = z.object({
  fullName: z.string().min(2, "Enter your full name"),
  email: z.string().email("Enter a valid email"),
  password: z.string().min(8, "At least 8 characters"),
  departmentId: z.string().min(1, "Select a department"),
  faculty: z.string().min(1, "Enter your faculty"),
  level: z.coerce.number().int().min(100).max(700),
});
type FormValues = z.infer<typeof schema>;

export default function RegisterPage() {
  const { register: registerUser } = useAuth();
  const navigate = useNavigate();
  const { data: departments } = useQuery({ queryKey: ["departments"], queryFn: departmentService.list });

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<FormValues>({ resolver: zodResolver(schema) });

  async function onSubmit(values: FormValues) {
    try {
      const user = await registerUser({ ...values, role: "STUDENT" });
      toast.success(`Welcome to EduEnroll, ${user.student?.fullName}`);
      navigate("/student/dashboard");
    } catch (err) {
      toast.error(apiErrorMessage(err, "Could not create your account"));
    }
  }

  return (
    <div className="min-h-screen bg-mist flex items-center justify-center px-6 py-10">
      <div className="w-full max-w-md">
        <div className="flex items-center gap-2 justify-center mb-8">
          <div className="w-9 h-9 rounded-lg bg-forest-700 flex items-center justify-center">
            <GraduationCap className="w-5 h-5 text-white" />
          </div>
          <span className="font-display font-bold text-xl text-ink">EduEnroll</span>
        </div>

        <div className="bg-white rounded-xl2 border border-gray-100 shadow-card p-7">
          <h1 className="font-display text-xl font-semibold text-ink mb-1">Create your student account</h1>
          <p className="text-sm text-gray-500 mb-6">Instructor and admin accounts are created by the registrar.</p>

          <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
            <Input label="Full name" placeholder="Jane Doe" {...register("fullName")} error={errors.fullName?.message} />
            <Input label="Email" type="email" placeholder="you@eduenroll.edu" {...register("email")} error={errors.email?.message} />
            <Input label="Password" type="password" placeholder="At least 8 characters" {...register("password")} error={errors.password?.message} />

            <Select label="Department" {...register("departmentId")} error={errors.departmentId?.message} defaultValue="">
              <option value="" disabled>Select department</option>
              {departments?.map((d) => (
                <option key={d.id} value={d.id}>{d.name}</option>
              ))}
            </Select>

            <div className="grid grid-cols-2 gap-3">
              <Input label="Faculty" placeholder="Faculty of Science" {...register("faculty")} error={errors.faculty?.message} />
              <Select label="Level" {...register("level")} error={errors.level?.message} defaultValue="100">
                {[100, 200, 300, 400, 500].map((lvl) => (
                  <option key={lvl} value={lvl}>{lvl} Level</option>
                ))}
              </Select>
            </div>

            <Button type="submit" className="w-full mt-2" isLoading={isSubmitting}>
              Create account
            </Button>
          </form>

          <p className="text-sm text-gray-500 text-center mt-6">
            Already registered?{" "}
            <Link to="/login" className="text-forest-700 font-medium hover:underline">
              Sign in
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}
