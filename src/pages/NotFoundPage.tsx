import { Link } from "react-router-dom";
import { Button } from "@/components/ui/Button";
import { Compass } from "lucide-react";

export default function NotFoundPage() {
  return (
    <div className="min-h-screen bg-mist flex flex-col items-center justify-center text-center px-6">
      <div className="w-14 h-14 rounded-full bg-mint flex items-center justify-center mb-5">
        <Compass className="w-7 h-7 text-forest-700" />
      </div>
      <h1 className="font-display text-2xl font-bold text-ink">Page not found</h1>
      <p className="text-gray-500 mt-2 max-w-sm">
        The page you're looking for doesn't exist, or you don't have access to view it.
      </p>
      <Link to="/">
        <Button className="mt-6">Back to home</Button>
      </Link>
    </div>
  );
}
