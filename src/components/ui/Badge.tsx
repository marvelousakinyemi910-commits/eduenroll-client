import { cn } from "@/lib/utils";

const styles: Record<string, string> = {
  PENDING: "bg-amber-50 text-amber-700 border-amber-200",
  APPROVED: "bg-mint text-forest-900 border-forest-100",
  REJECTED: "bg-red-50 text-red-700 border-red-200",
  DROPPED: "bg-gray-100 text-gray-500 border-gray-200",
  default: "bg-gray-100 text-gray-700 border-gray-200",
};

export function Badge({ status, children }: { status?: string; children: React.ReactNode }) {
  return (
    <span
      className={cn(
        "inline-flex items-center rounded-full border px-2.5 py-1 text-xs font-medium",
        styles[status ?? "default"] ?? styles.default
      )}
    >
      {children}
    </span>
  );
}
