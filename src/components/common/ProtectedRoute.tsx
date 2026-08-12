import { Navigate, Outlet } from "react-router-dom";
import { useAuth } from "@/context/AuthContext";
import { Role } from "@/types";
import { Loader2 } from "lucide-react";

export function ProtectedRoute({ allow }: { allow: Role[] }) {
  const { user, isLoading } = useAuth();

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-mist">
        <Loader2 className="w-6 h-6 text-forest-700 animate-spin" />
      </div>
    );
  }

  if (!user) return <Navigate to="/login" replace />;
  if (!allow.includes(user.role)) {
    const fallback =
      user.role === "ADMIN" ? "/admin/dashboard" : user.role === "STUDENT" ? "/student/dashboard" : "/profile";
    return <Navigate to={fallback} replace />;
  }

  return <Outlet />;
}
