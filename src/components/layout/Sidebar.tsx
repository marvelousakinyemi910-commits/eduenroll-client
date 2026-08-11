import { NavLink } from "react-router-dom";
import {
  LayoutDashboard,
  BookOpen,
  ClipboardList,
  GraduationCap,
  CalendarDays,
  Users,
  UserCog,
  Building2,
  CalendarRange,
  BarChart3,
  Settings,
  X,
} from "lucide-react";
import { useAuth } from "@/context/AuthContext";
import { cn } from "@/lib/utils";

const studentLinks = [
  { to: "/student/dashboard", label: "Dashboard", icon: LayoutDashboard },
  { to: "/student/courses", label: "Courses", icon: BookOpen },
  { to: "/student/registrations", label: "My Registrations", icon: ClipboardList },
  { to: "/student/timetable", label: "Timetable", icon: CalendarDays },
  { to: "/student/transcript", label: "Transcript", icon: GraduationCap },
];

const adminLinks = [
  { to: "/admin/dashboard", label: "Dashboard", icon: LayoutDashboard },
  { to: "/admin/students", label: "Students", icon: Users },
  { to: "/admin/instructors", label: "Instructors", icon: UserCog },
  { to: "/admin/departments", label: "Departments", icon: Building2 },
  { to: "/admin/semesters", label: "Semesters", icon: CalendarRange },
  { to: "/admin/courses", label: "Courses", icon: BookOpen },
  { to: "/admin/registrations", label: "Registrations", icon: ClipboardList },
  { to: "/admin/reports", label: "Reports", icon: BarChart3 },
];

export function Sidebar({ mobileOpen, onClose }: { mobileOpen: boolean; onClose: () => void }) {
  const { user } = useAuth();
  const links = user?.role === "ADMIN" ? adminLinks : studentLinks;

  return (
    <>
      {/* Mobile scrim */}
      {mobileOpen && (
        <div className="fixed inset-0 z-40 bg-forest-900/30 backdrop-blur-sm lg:hidden" onClick={onClose} />
      )}
      <aside
        className={cn(
          "fixed z-50 lg:z-0 top-0 left-0 h-full w-64 bg-white border-r border-gray-100 flex flex-col transition-transform lg:translate-x-0 lg:static",
          mobileOpen ? "translate-x-0" : "-translate-x-full"
        )}
      >
        <div className="h-16 flex items-center justify-between px-5 border-b border-gray-100">
          <a href="/" className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-lg bg-forest-700 flex items-center justify-center">
              <GraduationCap className="w-4.5 h-4.5 text-white" size={18} />
            </div>
            <span className="font-display font-bold text-ink tracking-tight">EduEnroll</span>
          </a>
          <button onClick={onClose} className="lg:hidden p-1.5 rounded-lg hover:bg-gray-100">
            <X className="w-5 h-5" />
          </button>
        </div>

        <nav className="flex-1 overflow-y-auto py-4 px-3 space-y-1">
          {links.map(({ to, label, icon: Icon }) => (
            <NavLink
              key={to}
              to={to}
              onClick={onClose}
              className={({ isActive }) =>
                cn(
                  "flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-colors",
                  isActive ? "bg-mint text-forest-900" : "text-gray-500 hover:bg-gray-50 hover:text-ink"
                )
              }
            >
              <Icon className="w-4.5 h-4.5" size={18} />
              {label}
            </NavLink>
          ))}
        </nav>

        <div className="p-3 border-t border-gray-100">
          <NavLink
            to="/profile"
            onClick={onClose}
            className={({ isActive }) =>
              cn(
                "flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-colors",
                isActive ? "bg-mint text-forest-900" : "text-gray-500 hover:bg-gray-50 hover:text-ink"
              )
            }
          >
            <Settings className="w-4.5 h-4.5" size={18} />
            Settings
          </NavLink>
        </div>
      </aside>
    </>
  );
}
