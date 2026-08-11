import { useState, useRef, useEffect } from "react";
import { Menu, LogOut, User as UserIcon, ChevronDown } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "@/context/AuthContext";
import { initials } from "@/lib/utils";
import toast from "react-hot-toast";

export function Topbar({ onMenuClick, title }: { onMenuClick: () => void; title?: string }) {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [menuOpen, setMenuOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  const displayName = user?.student?.fullName ?? user?.instructor?.name ?? user?.admin?.fullName ?? user?.email ?? "";

  useEffect(() => {
    function onClick(e: MouseEvent) {
      if (ref.current && !ref.current.contains(e.target as Node)) setMenuOpen(false);
    }
    document.addEventListener("mousedown", onClick);
    return () => document.removeEventListener("mousedown", onClick);
  }, []);

  async function handleLogout() {
    await logout();
    toast.success("Signed out");
    navigate("/login");
  }

  return (
    <header className="sticky top-0 z-30 h-16 glass border-b border-gray-100 flex items-center justify-between px-4 lg:px-8">
      <div className="flex items-center gap-3">
        <button onClick={onMenuClick} className="lg:hidden p-2 rounded-lg hover:bg-gray-100">
          <Menu className="w-5 h-5" />
        </button>
        {title && <h1 className="font-display font-semibold text-lg text-ink">{title}</h1>}
      </div>

      <div className="relative" ref={ref}>
        <button
          onClick={() => setMenuOpen((o) => !o)}
          className="flex items-center gap-2.5 pl-2 pr-3 py-1.5 rounded-xl hover:bg-gray-50"
        >
          <div className="w-8 h-8 rounded-full bg-forest-700 text-white flex items-center justify-center text-xs font-semibold">
            {initials(displayName || "U")}
          </div>
          <span className="hidden sm:block text-sm font-medium text-ink max-w-[140px] truncate">{displayName}</span>
          <ChevronDown className="w-4 h-4 text-gray-400" />
        </button>

        {menuOpen && (
          <div className="absolute right-0 mt-2 w-48 bg-white rounded-xl shadow-card border border-gray-100 py-1.5 animate-fade-up">
            <button
              onClick={() => {
                setMenuOpen(false);
                navigate("/profile");
              }}
              className="w-full flex items-center gap-2 px-3.5 py-2 text-sm text-gray-600 hover:bg-gray-50"
            >
              <UserIcon className="w-4 h-4" /> Profile
            </button>
            <button
              onClick={handleLogout}
              className="w-full flex items-center gap-2 px-3.5 py-2 text-sm text-red-600 hover:bg-red-50"
            >
              <LogOut className="w-4 h-4" /> Sign out
            </button>
          </div>
        )}
      </div>
    </header>
  );
}
