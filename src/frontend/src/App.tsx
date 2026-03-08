import { Toaster } from "@/components/ui/sonner";
import { useCallback, useState } from "react";
import { toast } from "sonner";
import type { Book, StudentProfile, TeacherProfile } from "./backend.d";
import AdminDashboard from "./components/AdminDashboard";
import AdminLoginScreen from "./components/AdminLoginScreen";
import BookReader from "./components/BookReader";
import OtpScreen from "./components/OtpScreen";
import RoleSelectScreen from "./components/RoleSelectScreen";
import SideMenu from "./components/SideMenu";
import SplashScreen from "./components/SplashScreen";
import StudentDashboard from "./components/StudentDashboard";
import StudentLoginScreen from "./components/StudentLoginScreen";
import TeacherDashboard from "./components/TeacherDashboard";
import TeacherLoginScreen from "./components/TeacherLoginScreen";
import { useActor } from "./hooks/useActor";

export type AppScreen =
  | "splash"
  | "roleSelect"
  | "studentLogin"
  | "teacherLogin"
  | "studentOtp"
  | "teacherOtp"
  | "studentDashboard"
  | "teacherDashboard"
  | "bookReader"
  | "adminLogin"
  | "adminDashboard";

export type UserRole = "student" | "teacher" | "admin";

export interface StudentFormData {
  name: string;
  schoolName: string;
  standard: string;
  email: string;
  mobileNumber: string;
}

export interface TeacherFormData {
  name: string;
  schoolName: string;
  email: string;
  mobileNumber: string;
}

export default function App() {
  const { actor } = useActor();
  const [screen, setScreen] = useState<AppScreen>("splash");
  const [menuOpen, setMenuOpen] = useState(false);
  const [userRole, setUserRole] = useState<UserRole | null>(null);
  const [studentProfile, setStudentProfile] = useState<StudentProfile | null>(
    null,
  );
  const [teacherProfile, setTeacherProfile] = useState<TeacherProfile | null>(
    null,
  );
  const [selectedBook, setSelectedBook] = useState<Book | null>(null);
  const [currentPage, setCurrentPage] = useState(1);

  // Pending form data while OTP is being verified
  const [pendingStudentData, setPendingStudentData] =
    useState<StudentFormData | null>(null);
  const [pendingTeacherData, setPendingTeacherData] =
    useState<TeacherFormData | null>(null);
  const [otpMobile, setOtpMobile] = useState("");

  const handleSplashDone = useCallback(() => {
    setScreen("roleSelect");
  }, []);

  const handleRoleSelect = useCallback((role: UserRole) => {
    setUserRole(role);
    if (role === "admin") {
      setScreen("adminLogin");
    } else {
      setScreen(role === "student" ? "studentLogin" : "teacherLogin");
    }
  }, []);

  const handleAdminLogin = useCallback(() => {
    setScreen("adminDashboard");
  }, []);

  const handleStudentSendOtp = useCallback((data: StudentFormData) => {
    setPendingStudentData(data);
    setOtpMobile(data.mobileNumber);
    setScreen("studentOtp");
  }, []);

  const handleTeacherSendOtp = useCallback((data: TeacherFormData) => {
    setPendingTeacherData(data);
    setOtpMobile(data.mobileNumber);
    setScreen("teacherOtp");
  }, []);

  const handleOtpVerified = useCallback(async () => {
    if (!actor) return;
    try {
      if (userRole === "student" && pendingStudentData) {
        try {
          await actor.registerStudent(
            pendingStudentData.name,
            pendingStudentData.schoolName,
            pendingStudentData.standard,
            pendingStudentData.email,
            pendingStudentData.mobileNumber,
          );
        } catch (regErr) {
          // If already registered, proceed to fetch existing profile
          const msg = regErr instanceof Error ? regErr.message : String(regErr);
          if (!msg.toLowerCase().includes("already registered")) throw regErr;
        }
        const profile = await actor.getStudentProfile();
        setStudentProfile(profile);
        setScreen("studentDashboard");
        toast.success(`Welcome, ${profile.name}!`);
      } else if (userRole === "teacher" && pendingTeacherData) {
        try {
          await actor.registerTeacher(
            pendingTeacherData.name,
            pendingTeacherData.schoolName,
            pendingTeacherData.email,
            pendingTeacherData.mobileNumber,
          );
        } catch (regErr) {
          // If already registered, proceed to fetch existing profile
          const msg = regErr instanceof Error ? regErr.message : String(regErr);
          if (!msg.toLowerCase().includes("already registered")) throw regErr;
        }
        const profile = await actor.getTeacherProfile();
        setTeacherProfile(profile);
        setScreen("teacherDashboard");
        toast.success(`Welcome, ${profile.name}!`);
      }
    } catch (e) {
      console.error(e);
      toast.error("Registration failed. Please try again.");
    }
  }, [actor, userRole, pendingStudentData, pendingTeacherData]);

  const handleOpenBook = useCallback((book: Book) => {
    setSelectedBook(book);
    setCurrentPage(1);
    setScreen("bookReader");
  }, []);

  const handleLogout = useCallback(() => {
    setStudentProfile(null);
    setTeacherProfile(null);
    setSelectedBook(null);
    setPendingStudentData(null);
    setPendingTeacherData(null);
    setUserRole(null);
    setOtpMobile("");
    setMenuOpen(false);
    setScreen("roleSelect");
    toast.success("Logged out successfully");
  }, []);

  const handleBackToLogin = useCallback(() => {
    if (userRole === "student") {
      setScreen("studentLogin");
    } else {
      setScreen("teacherLogin");
    }
  }, [userRole]);

  const isDashboard =
    screen === "studentDashboard" ||
    screen === "teacherDashboard" ||
    screen === "bookReader" ||
    screen === "adminDashboard";

  return (
    <div
      className="min-h-dvh gradient-app-bg"
      onContextMenu={(e) => e.preventDefault()}
    >
      <div className="mobile-container overflow-hidden">
        {screen === "splash" && <SplashScreen onDone={handleSplashDone} />}

        {screen === "roleSelect" && (
          <RoleSelectScreen onSelectRole={handleRoleSelect} />
        )}

        {screen === "studentLogin" && (
          <StudentLoginScreen
            actor={actor}
            onSendOtp={handleStudentSendOtp}
            onBack={() => setScreen("roleSelect")}
          />
        )}

        {screen === "teacherLogin" && (
          <TeacherLoginScreen
            actor={actor}
            onSendOtp={handleTeacherSendOtp}
            onBack={() => setScreen("roleSelect")}
          />
        )}

        {screen === "studentOtp" && (
          <OtpScreen
            actor={actor}
            mobileNumber={otpMobile}
            onVerified={handleOtpVerified}
            onBack={handleBackToLogin}
          />
        )}

        {screen === "teacherOtp" && (
          <OtpScreen
            actor={actor}
            mobileNumber={otpMobile}
            onVerified={handleOtpVerified}
            onBack={handleBackToLogin}
          />
        )}

        {screen === "studentDashboard" && studentProfile && (
          <StudentDashboard
            actor={actor}
            profile={studentProfile}
            onOpenBook={handleOpenBook}
            onMenuOpen={() => setMenuOpen(true)}
          />
        )}

        {screen === "teacherDashboard" && teacherProfile && (
          <TeacherDashboard
            actor={actor}
            profile={teacherProfile}
            onOpenBook={handleOpenBook}
            onMenuOpen={() => setMenuOpen(true)}
          />
        )}

        {screen === "bookReader" && selectedBook && (
          <BookReader
            actor={actor}
            book={selectedBook}
            currentPage={currentPage}
            onPageChange={setCurrentPage}
            onBack={() =>
              setScreen(
                userRole === "student"
                  ? "studentDashboard"
                  : "teacherDashboard",
              )
            }
            onHome={() =>
              setScreen(
                userRole === "student"
                  ? "studentDashboard"
                  : "teacherDashboard",
              )
            }
          />
        )}

        {screen === "adminLogin" && (
          <AdminLoginScreen
            actor={actor}
            onBack={() => setScreen("roleSelect")}
            onLoginSuccess={handleAdminLogin}
          />
        )}

        {screen === "adminDashboard" && (
          <AdminDashboard
            actor={actor}
            onMenuOpen={() => setMenuOpen(true)}
            onLogout={handleLogout}
          />
        )}

        {/* Side Drawer Menu */}
        {isDashboard && (
          <SideMenu
            open={menuOpen}
            onClose={() => setMenuOpen(false)}
            userRole={userRole}
            studentProfile={studentProfile}
            teacherProfile={teacherProfile}
            onLogout={handleLogout}
          />
        )}
      </div>

      <Toaster position="top-center" richColors />
    </div>
  );
}
