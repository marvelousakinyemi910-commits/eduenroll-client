import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import { GraduationCap, ShieldCheck, CalendarClock, BarChart3, ArrowRight } from "lucide-react";
import { SeatMeter } from "@/components/ui/SeatMeter";
import { Button } from "@/components/ui/Button";

const demoCourses = [
  { code: "CSC201", title: "Data Structures & Algorithms", credits: 4, enrolled: 47, max: 50 },
  { code: "MTH101", title: "Calculus I", credits: 3, enrolled: 80, max: 80 },
  { code: "CSC101", title: "Intro to Computer Science", credits: 3, enrolled: 22, max: 60 },
];

const features = [
  {
    icon: ShieldCheck,
    title: "No over-enrollment, ever",
    desc: "Seats, prerequisites, credit load, and time clashes are checked before a registration is ever created.",
  },
  {
    icon: CalendarClock,
    title: "One active term at a time",
    desc: "Admins open and close registration windows per semester — students only see what's actually registrable.",
  },
  {
    icon: BarChart3,
    title: "Real-time academic picture",
    desc: "GPA, CGPA, and transcripts compute live from approved grades — no end-of-term spreadsheet reconciliation.",
  },
];

export default function LandingPage() {
  return (
    <div className="min-h-screen bg-mist overflow-x-hidden">
      {/* Nav */}
      <header className="glass sticky top-0 z-30 border-b border-gray-100">
        <div className="max-w-7xl mx-auto px-6 h-16 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-lg bg-forest-700 flex items-center justify-center">
              <GraduationCap className="w-4.5 h-4.5 text-white" size={18} />
            </div>
            <span className="font-display font-bold text-ink tracking-tight">EduEnroll</span>
          </div>
          <div className="flex items-center gap-3">
            <Link to="/login">
              <Button variant="ghost" size="sm">Sign in</Button>
            </Link>
            <Link to="/register">
              <Button size="sm">Get started</Button>
            </Link>
          </div>
        </div>
      </header>

      {/* Hero */}
      <section className="max-w-7xl mx-auto px-6 pt-16 pb-20 grid lg:grid-cols-2 gap-14 items-center">
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
        >
          <span className="inline-block text-xs font-mono uppercase tracking-wider text-forest-700 bg-mint px-3 py-1 rounded-full mb-5">
            Course registration, done right
          </span>
          <h1 className="font-display text-4xl sm:text-5xl font-bold text-ink leading-[1.1] tracking-tight">
            Register for classes without the chaos of over-enrollment.
          </h1>
          <p className="mt-5 text-gray-500 text-lg max-w-lg">
            EduEnroll gives students a live, honest view of every seat, prerequisite, and time clash — and gives
            administrators one dashboard to run the whole term.
          </p>
          <div className="mt-8 flex items-center gap-3">
            <Link to="/register">
              <Button size="lg">
                Create an account <ArrowRight className="w-4 h-4" />
              </Button>
            </Link>
            <Link to="/login">
              <Button size="lg" variant="outline">I already have one</Button>
            </Link>
          </div>
        </motion.div>

        {/* Signature element: live seat meters on a stacked card deck */}
        <motion.div
          initial={{ opacity: 0, y: 24 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.15 }}
          className="space-y-4"
        >
          {demoCourses.map((c, i) => (
            <motion.div
              key={c.code}
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.4, delay: 0.2 + i * 0.1 }}
              className="bg-white rounded-xl2 border border-gray-100 shadow-card p-5"
            >
              <div className="flex items-center justify-between mb-3">
                <div>
                  <p className="font-mono text-xs text-forest-700 font-semibold">{c.code}</p>
                  <p className="font-display font-semibold text-ink">{c.title}</p>
                </div>
                <span className="text-xs text-gray-400">{c.credits} credits</span>
              </div>
              <SeatMeter current={c.enrolled} max={c.max} />
            </motion.div>
          ))}
        </motion.div>
      </section>

      {/* Features */}
      <section className="max-w-7xl mx-auto px-6 pb-24">
        <div className="grid sm:grid-cols-3 gap-6">
          {features.map(({ icon: Icon, title, desc }) => (
            <div key={title} className="bg-white rounded-xl2 border border-gray-100 p-6">
              <div className="w-10 h-10 rounded-xl bg-mint flex items-center justify-center mb-4">
                <Icon className="w-5 h-5 text-forest-700" />
              </div>
              <h3 className="font-display font-semibold text-ink mb-1.5">{title}</h3>
              <p className="text-sm text-gray-500 leading-relaxed">{desc}</p>
            </div>
          ))}
        </div>
      </section>

      <footer className="border-t border-gray-100 py-8">
        <div className="max-w-7xl mx-auto px-6 text-sm text-gray-400 flex items-center justify-between">
          <span>© {new Date().getFullYear()} EduEnroll</span>
          <span className="font-mono">v1.0 MVP</span>
        </div>
      </footer>
    </div>
  );
}
