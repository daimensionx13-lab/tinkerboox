import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import {
  BookMarked,
  ChevronRight,
  HeadphonesIcon,
  LogOut,
  Mail,
  MessageCircle,
  Phone,
  School,
  User,
  X,
} from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import { useState } from "react";
import type { UserRole } from "../App";
import type { StudentProfile, TeacherProfile } from "../backend.d";

interface SideMenuProps {
  open: boolean;
  onClose: () => void;
  userRole: UserRole | null;
  studentProfile: StudentProfile | null;
  teacherProfile: TeacherProfile | null;
  onLogout: () => void;
}

type Panel = "main" | "profile" | "support";

export default function SideMenu({
  open,
  onClose,
  userRole,
  studentProfile,
  teacherProfile,
  onLogout,
}: SideMenuProps) {
  const [panel, setPanel] = useState<Panel>("main");

  const profile = userRole === "student" ? studentProfile : teacherProfile;
  const name = profile?.name ?? "User";
  const initial = name.charAt(0).toUpperCase();

  const handleClose = () => {
    setPanel("main");
    onClose();
  };

  return (
    <AnimatePresence>
      {open && (
        <>
          {/* Backdrop */}
          <motion.div
            className="fixed inset-0 z-50 bg-black/40 backdrop-blur-sm"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={handleClose}
            style={{ maxWidth: "430px", margin: "0 auto" }}
          />

          {/* Drawer */}
          <motion.aside
            data-ocid="menu.sheet"
            className="fixed top-0 left-0 bottom-0 z-50 w-80 bg-white shadow-2xl flex flex-col"
            style={{ maxWidth: "min(320px, 85vw)" }}
            initial={{ x: "-100%" }}
            animate={{ x: 0 }}
            exit={{ x: "-100%" }}
            transition={{ type: "spring", damping: 25, stiffness: 300 }}
          >
            {/* Close button */}
            <button
              type="button"
              onClick={handleClose}
              className="absolute top-4 right-4 w-9 h-9 rounded-xl bg-secondary flex items-center justify-center hover:bg-secondary/80 z-10"
              aria-label="Close menu"
            >
              <X className="w-4 h-4" />
            </button>

            {/* Header */}
            <div
              className="pt-12 pb-5 px-5 relative overflow-hidden"
              style={{
                background:
                  userRole === "admin"
                    ? "linear-gradient(135deg, oklch(0.56 0.22 340), oklch(0.52 0.2 285))"
                    : userRole === "teacher"
                      ? "linear-gradient(135deg, oklch(0.55 0.2 165), oklch(0.62 0.18 195))"
                      : "linear-gradient(135deg, oklch(0.5 0.2 240), oklch(0.52 0.2 285))",
              }}
            >
              <div className="absolute top-0 right-0 w-20 h-20 rounded-full bg-white/10 -translate-y-6 translate-x-6" />
              <div className="w-14 h-14 rounded-2xl bg-white/25 flex items-center justify-center mb-3 relative z-10">
                {userRole === "admin" ? (
                  <BookMarked className="w-7 h-7 text-white" />
                ) : (
                  <span className="text-2xl font-extrabold text-white">
                    {initial}
                  </span>
                )}
              </div>
              <h3 className="text-lg font-extrabold text-white font-display relative z-10">
                {userRole === "admin" ? "Admin Panel" : name}
              </h3>
              <p className="text-white/75 text-xs relative z-10">
                {userRole === "admin"
                  ? "Manage books & content"
                  : userRole === "student" && studentProfile
                    ? `${studentProfile.standard} · ${studentProfile.schoolName}`
                    : (profile?.schoolName ?? "")}
              </p>
            </div>

            {/* Navigation */}
            <div className="flex-1 overflow-y-auto">
              <AnimatePresence mode="wait">
                {panel === "main" && (
                  <motion.div
                    key="main"
                    initial={{ opacity: 0, x: -10 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, x: 10 }}
                    className="p-4 space-y-2"
                  >
                    {/* User Details — hidden for admin */}
                    {userRole !== "admin" && (
                      <button
                        type="button"
                        data-ocid="menu.user_details_button"
                        className="w-full flex items-center gap-3 px-4 py-3.5 rounded-2xl hover:bg-secondary/60 transition-colors text-left group"
                        onClick={() => setPanel("profile")}
                      >
                        <div className="w-10 h-10 rounded-xl bg-brand-blue/10 flex items-center justify-center">
                          <User className="w-5 h-5 text-brand-blue" />
                        </div>
                        <div className="flex-1">
                          <p className="font-semibold text-sm text-foreground">
                            User Details
                          </p>
                          <p className="text-xs text-muted-foreground">
                            View your profile info
                          </p>
                        </div>
                        <ChevronRight className="w-4 h-4 text-muted-foreground group-hover:text-foreground transition-colors" />
                      </button>
                    )}

                    {/* Customer Support */}
                    <button
                      type="button"
                      data-ocid="menu.support_button"
                      className="w-full flex items-center gap-3 px-4 py-3.5 rounded-2xl hover:bg-secondary/60 transition-colors text-left group"
                      onClick={() => setPanel("support")}
                    >
                      <div className="w-10 h-10 rounded-xl bg-brand-green/10 flex items-center justify-center">
                        <HeadphonesIcon className="w-5 h-5 text-brand-green" />
                      </div>
                      <div className="flex-1">
                        <p className="font-semibold text-sm text-foreground">
                          Customer Support
                        </p>
                        <p className="text-xs text-muted-foreground">
                          Get help & contact us
                        </p>
                      </div>
                      <ChevronRight className="w-4 h-4 text-muted-foreground group-hover:text-foreground transition-colors" />
                    </button>

                    <Separator className="my-2" />

                    {/* Logout */}
                    <button
                      type="button"
                      data-ocid="menu.logout_button"
                      className="w-full flex items-center gap-3 px-4 py-3.5 rounded-2xl hover:bg-destructive/5 transition-colors text-left group"
                      onClick={onLogout}
                    >
                      <div className="w-10 h-10 rounded-xl bg-destructive/10 flex items-center justify-center">
                        <LogOut className="w-5 h-5 text-destructive" />
                      </div>
                      <div className="flex-1">
                        <p className="font-semibold text-sm text-destructive">
                          Logout
                        </p>
                        <p className="text-xs text-muted-foreground">
                          Sign out of your account
                        </p>
                      </div>
                    </button>
                  </motion.div>
                )}

                {panel === "profile" && (
                  <motion.div
                    key="profile"
                    data-ocid="profile.panel"
                    initial={{ opacity: 0, x: 20 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, x: -20 }}
                    className="p-4"
                  >
                    <button
                      type="button"
                      onClick={() => setPanel("main")}
                      className="flex items-center gap-1.5 text-sm text-muted-foreground hover:text-foreground mb-4 transition-colors"
                    >
                      <ChevronRight className="w-4 h-4 rotate-180" /> Back
                    </button>
                    <h4 className="text-lg font-extrabold font-display mb-4">
                      User Details
                    </h4>
                    <div className="space-y-3">
                      <ProfileField
                        icon={<User className="w-4 h-4 text-brand-blue" />}
                        label="Name"
                        value={profile?.name}
                      />
                      <ProfileField
                        icon={<School className="w-4 h-4 text-brand-green" />}
                        label="School"
                        value={profile?.schoolName}
                      />
                      {userRole === "student" && studentProfile && (
                        <ProfileField
                          icon={
                            <BookMarked className="w-4 h-4 text-brand-purple" />
                          }
                          label="Standard"
                          value={studentProfile.standard}
                        />
                      )}
                      {userRole === "teacher" && (
                        <ProfileField
                          icon={
                            <BookMarked className="w-4 h-4 text-brand-purple" />
                          }
                          label="Role"
                          value="Teacher"
                        />
                      )}
                      <ProfileField
                        icon={<Mail className="w-4 h-4 text-brand-pink" />}
                        label="Email"
                        value={profile?.email}
                      />
                      <ProfileField
                        icon={<Phone className="w-4 h-4 text-brand-orange" />}
                        label="Mobile"
                        value={profile?.mobileNumber}
                      />
                    </div>
                  </motion.div>
                )}

                {panel === "support" && (
                  <motion.div
                    key="support"
                    data-ocid="support.panel"
                    initial={{ opacity: 0, x: 20 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, x: -20 }}
                    className="p-4"
                  >
                    <button
                      type="button"
                      onClick={() => setPanel("main")}
                      className="flex items-center gap-1.5 text-sm text-muted-foreground hover:text-foreground mb-4 transition-colors"
                    >
                      <ChevronRight className="w-4 h-4 rotate-180" /> Back
                    </button>
                    <h4 className="text-lg font-extrabold font-display mb-2">
                      Customer Support
                    </h4>
                    <p className="text-xs text-muted-foreground mb-5">
                      We're here to help! Reach out via any channel below.
                    </p>

                    <div className="space-y-3">
                      {/* Phone */}
                      <a
                        data-ocid="support.phone_button"
                        href="tel:+919876543210"
                        className="flex items-center gap-3 px-4 py-3.5 rounded-2xl hover:bg-secondary/60 transition-colors group w-full"
                      >
                        <div className="w-10 h-10 rounded-xl bg-brand-green/10 flex items-center justify-center">
                          <Phone className="w-5 h-5 text-brand-green" />
                        </div>
                        <div>
                          <p className="font-semibold text-sm text-foreground">
                            Call Us
                          </p>
                          <p className="text-xs text-muted-foreground">
                            +91-98765-43210
                          </p>
                        </div>
                      </a>

                      {/* Email */}
                      <a
                        data-ocid="support.email_button"
                        href="mailto:support@tinkerboox.com"
                        className="flex items-center gap-3 px-4 py-3.5 rounded-2xl hover:bg-secondary/60 transition-colors group w-full"
                      >
                        <div className="w-10 h-10 rounded-xl bg-brand-blue/10 flex items-center justify-center">
                          <Mail className="w-5 h-5 text-brand-blue" />
                        </div>
                        <div>
                          <p className="font-semibold text-sm text-foreground">
                            Email Us
                          </p>
                          <p className="text-xs text-muted-foreground">
                            support@tinkerboox.com
                          </p>
                        </div>
                      </a>

                      {/* WhatsApp */}
                      <a
                        href="https://wa.me/919876543210"
                        target="_blank"
                        rel="noopener noreferrer"
                        className="flex items-center gap-3 px-4 py-3.5 rounded-2xl hover:bg-secondary/60 transition-colors group w-full"
                      >
                        <div className="w-10 h-10 rounded-xl bg-brand-pink/10 flex items-center justify-center">
                          <MessageCircle className="w-5 h-5 text-brand-pink" />
                        </div>
                        <div>
                          <p className="font-semibold text-sm text-foreground">
                            WhatsApp
                          </p>
                          <p className="text-xs text-muted-foreground">
                            Chat with support
                          </p>
                        </div>
                      </a>
                    </div>

                    <div className="mt-6 p-4 rounded-2xl bg-secondary/60">
                      <p className="text-xs text-muted-foreground text-center leading-relaxed">
                        Support hours: Mon–Sat, 9AM–6PM IST
                      </p>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>

            {/* App version */}
            <div className="p-4 text-center border-t border-border">
              <p className="text-xs text-muted-foreground">Tinkerboox v1.0</p>
            </div>
          </motion.aside>
        </>
      )}
    </AnimatePresence>
  );
}

interface ProfileFieldProps {
  icon: React.ReactNode;
  label: string;
  value?: string;
}

function ProfileField({ icon, label, value }: ProfileFieldProps) {
  return (
    <div className="flex items-start gap-3 px-4 py-3 rounded-2xl bg-secondary/40">
      <div className="mt-0.5">{icon}</div>
      <div className="min-w-0 flex-1">
        <p className="text-xs text-muted-foreground font-medium">{label}</p>
        <p className="text-sm font-semibold text-foreground truncate">
          {value || "—"}
        </p>
      </div>
    </div>
  );
}
