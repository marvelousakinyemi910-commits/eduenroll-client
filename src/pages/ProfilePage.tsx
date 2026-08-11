import { useAuth } from "@/context/AuthContext";
import { Card } from "@/components/ui/Card";
import { initials } from "@/lib/utils";

export default function ProfilePage() {
  const { user } = useAuth();
  if (!user) return null;

  const name = user.student?.fullName ?? user.instructor?.name ?? user.admin?.fullName ?? user.email;
  const rows: [string, string | number | undefined][] = user.student
    ? [
        ["Student No.", user.student.studentNo],
        ["Department", user.student.department?.name],
        ["Faculty", user.student.faculty],
        ["Level", user.student.level],
        ["Phone", user.student.phone ?? "—"],
      ]
    : user.instructor
    ? [
        ["Instructor No.", user.instructor.instructorNo],
        ["Department", user.instructor.department?.name],
        ["Office", user.instructor.office ?? "—"],
        ["Phone", user.instructor.phone ?? "—"],
      ]
    : [["Role", "Administrator"]];

  return (
    <div className="max-w-2xl">
      <h1 className="font-display text-2xl font-bold text-ink mb-6">Profile</h1>
      <Card>
        <div className="flex items-center gap-4 pb-5 mb-5 border-b border-gray-100">
          <div className="w-14 h-14 rounded-full bg-forest-700 text-white flex items-center justify-center font-display font-semibold text-lg">
            {initials(name)}
          </div>
          <div>
            <p className="font-display font-semibold text-ink text-lg">{name}</p>
            <p className="text-sm text-gray-500">{user.email}</p>
          </div>
        </div>
        <dl className="grid grid-cols-2 gap-y-4 gap-x-6">
          {rows.map(([label, value]) => (
            <div key={label}>
              <dt className="text-xs text-gray-400 uppercase tracking-wide font-mono">{label}</dt>
              <dd className="text-sm text-ink font-medium mt-0.5">{value}</dd>
            </div>
          ))}
        </dl>
      </Card>
    </div>
  );
}
