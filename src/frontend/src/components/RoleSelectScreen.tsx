import { BookOpen, GraduationCap, Shield } from "lucide-react";
import { motion } from "motion/react";
import type { UserRole } from "../App";

interface RoleSelectScreenProps {
  onSelectRole: (role: UserRole) => void;
}

export default function RoleSelectScreen({
  onSelectRole,
}: RoleSelectScreenProps) {
  return (
    <div className="min-h-dvh flex flex-col items-center justify-center px-6 py-12 gradient-app-bg">
      {/* Logo + Title */}
      <motion.div
        className="flex flex-col items-center gap-3 mb-12"
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
      >
        <img
          src="/assets/uploads/Favicon-TB-1.png"
          alt="Tinkerboox"
          className="w-14 h-14 object-contain rounded-xl shadow-md"
          draggable={false}
        />
        <h2
          className="text-3xl font-extrabold font-display"
          style={{
            background:
              "linear-gradient(135deg, oklch(0.56 0.22 340), oklch(0.52 0.2 285))",
            WebkitBackgroundClip: "text",
            WebkitTextFillColor: "transparent",
            backgroundClip: "text",
          }}
        >
          Who are you?
        </h2>
        <p className="text-muted-foreground text-base text-center">
          Choose your role to get started
        </p>
      </motion.div>

      {/* Role cards */}
      <div className="flex flex-col gap-5 w-full max-w-sm">
        {/* Student card */}
        <motion.button
          data-ocid="role.student_button"
          className="group relative overflow-hidden rounded-3xl p-7 text-left w-full"
          style={{
            background:
              "linear-gradient(135deg, oklch(0.5 0.2 240), oklch(0.52 0.2 285))",
          }}
          onClick={() => onSelectRole("student")}
          initial={{ opacity: 0, x: -30 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{
            delay: 0.15,
            duration: 0.5,
            ease: [0.34, 1.56, 0.64, 1],
          }}
          whileHover={{ scale: 1.02, y: -2 }}
          whileTap={{ scale: 0.98 }}
        >
          <div className="absolute top-0 right-0 w-32 h-32 rounded-full opacity-10 bg-white -translate-y-8 translate-x-8" />
          <div className="absolute bottom-0 left-0 w-20 h-20 rounded-full opacity-10 bg-white translate-y-6 -translate-x-4" />
          <div className="relative z-10">
            <div className="w-14 h-14 bg-white/20 rounded-2xl flex items-center justify-center mb-4">
              <BookOpen className="w-7 h-7 text-white" />
            </div>
            <h3 className="text-2xl font-extrabold text-white font-display">
              Student
            </h3>
            <p className="text-white/80 text-sm mt-1">
              Access your class books & start reading
            </p>
          </div>
          <div className="absolute right-5 top-1/2 -translate-y-1/2 text-white/60 text-3xl">
            →
          </div>
        </motion.button>

        {/* Teacher card */}
        <motion.button
          data-ocid="role.teacher_button"
          className="group relative overflow-hidden rounded-3xl p-7 text-left w-full"
          style={{
            background:
              "linear-gradient(135deg, oklch(0.55 0.2 165), oklch(0.62 0.18 195))",
          }}
          onClick={() => onSelectRole("teacher")}
          initial={{ opacity: 0, x: 30 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{
            delay: 0.25,
            duration: 0.5,
            ease: [0.34, 1.56, 0.64, 1],
          }}
          whileHover={{ scale: 1.02, y: -2 }}
          whileTap={{ scale: 0.98 }}
        >
          <div className="absolute top-0 right-0 w-32 h-32 rounded-full opacity-10 bg-white -translate-y-8 translate-x-8" />
          <div className="absolute bottom-0 left-0 w-20 h-20 rounded-full opacity-10 bg-white translate-y-6 -translate-x-4" />
          <div className="relative z-10">
            <div className="w-14 h-14 bg-white/20 rounded-2xl flex items-center justify-center mb-4">
              <GraduationCap className="w-7 h-7 text-white" />
            </div>
            <h3 className="text-2xl font-extrabold text-white font-display">
              Teacher
            </h3>
            <p className="text-white/80 text-sm mt-1">
              Access all books & manage content
            </p>
          </div>
          <div className="absolute right-5 top-1/2 -translate-y-1/2 text-white/60 text-3xl">
            →
          </div>
        </motion.button>
      </div>

      {/* Admin access link */}
      <motion.button
        type="button"
        data-ocid="role_select.admin_button"
        onClick={() => onSelectRole("admin")}
        className="flex items-center gap-1.5 text-xs text-muted-foreground hover:text-foreground transition-colors mt-8 py-1"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 0.45 }}
      >
        <Shield className="w-3 h-3" />
        Admin Access
      </motion.button>

      {/* Footer */}
      <motion.p
        className="text-xs text-muted-foreground text-center mt-4"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 0.5 }}
      >
        © {new Date().getFullYear()}. Built with love using{" "}
        <a
          href={`https://caffeine.ai?utm_source=caffeine-footer&utm_medium=referral&utm_content=${encodeURIComponent(window.location.hostname)}`}
          target="_blank"
          rel="noopener noreferrer"
          className="underline hover:text-foreground transition-colors"
        >
          caffeine.ai
        </a>
      </motion.p>
    </div>
  );
}
