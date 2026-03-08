import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  ArrowLeft,
  BookMarked,
  Loader2,
  Mail,
  Phone,
  School,
  User,
} from "lucide-react";
import { motion } from "motion/react";
import { useState } from "react";
import { toast } from "sonner";
import type { StudentFormData } from "../App";
import type { backendInterface } from "../backend.d";

interface StudentLoginScreenProps {
  actor: backendInterface | null;
  onSendOtp: (data: StudentFormData) => void;
  onBack: () => void;
}

const STANDARDS = [
  "Class 1",
  "Class 2",
  "Class 3",
  "Class 4",
  "Class 5",
  "Class 6",
  "Class 7",
  "Class 8",
  "Class 9",
  "Class 10",
];

export default function StudentLoginScreen({
  actor,
  onSendOtp,
  onBack,
}: StudentLoginScreenProps) {
  const [form, setForm] = useState<StudentFormData>({
    name: "",
    schoolName: "",
    standard: "",
    email: "",
    mobileNumber: "",
  });
  const [isLoading, setIsLoading] = useState(false);
  const [errors, setErrors] = useState<Partial<StudentFormData>>({});

  const validate = () => {
    const newErrors: Partial<StudentFormData> = {};
    if (!form.name.trim()) newErrors.name = "Name is required";
    if (!form.schoolName.trim())
      newErrors.schoolName = "School name is required";
    if (!form.standard) newErrors.standard = "Please select your class";
    if (!form.email.trim() || !/\S+@\S+\.\S+/.test(form.email))
      newErrors.email = "Valid email is required";
    if (!form.mobileNumber.trim() || !/^[6-9]\d{9}$/.test(form.mobileNumber))
      newErrors.mobileNumber = "Valid 10-digit mobile number required";
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSendOtp = async () => {
    if (!validate()) return;
    if (!actor) {
      toast.error("Connecting to server… please try again.");
      return;
    }
    setIsLoading(true);
    try {
      const otp = await actor.generateOTP(form.mobileNumber);
      toast.success(`OTP sent! Demo OTP: ${otp}`, { duration: 10000 });
      onSendOtp(form);
    } catch (e) {
      console.error(e);
      toast.error("Failed to send OTP. Please try again.");
    } finally {
      setIsLoading(false);
    }
  };

  const setField = (field: keyof StudentFormData, value: string) => {
    setForm((prev) => ({ ...prev, [field]: value }));
    if (errors[field]) setErrors((prev) => ({ ...prev, [field]: undefined }));
  };

  return (
    <div className="min-h-dvh flex flex-col gradient-app-bg">
      {/* Header */}
      <div className="flex items-center gap-3 px-4 pt-safe py-4">
        <button
          type="button"
          onClick={onBack}
          className="w-10 h-10 rounded-xl bg-white/80 flex items-center justify-center shadow-sm hover:bg-white transition-colors"
          aria-label="Go back"
        >
          <ArrowLeft className="w-5 h-5 text-foreground" />
        </button>
        <div>
          <h1 className="text-xl font-extrabold font-display text-foreground">
            Student Login
          </h1>
          <p className="text-xs text-muted-foreground">
            Enter your details below
          </p>
        </div>
      </div>

      {/* Form */}
      <div className="flex-1 px-4 pb-8 overflow-y-auto">
        <motion.div
          className="bg-white rounded-3xl p-6 shadow-md space-y-5 card-float"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4 }}
        >
          {/* Student Name */}
          <div className="space-y-1.5">
            <Label
              htmlFor="student-name"
              className="font-semibold text-sm flex items-center gap-1.5"
            >
              <User className="w-3.5 h-3.5 text-brand-pink" /> Student Name
            </Label>
            <Input
              id="student-name"
              data-ocid="student.name_input"
              placeholder="Enter your full name"
              value={form.name}
              onChange={(e) => setField("name", e.target.value)}
              className={`rounded-xl h-12 ${errors.name ? "border-destructive" : ""}`}
            />
            {errors.name && (
              <p className="text-destructive text-xs">{errors.name}</p>
            )}
          </div>

          {/* School Name */}
          <div className="space-y-1.5">
            <Label
              htmlFor="student-school"
              className="font-semibold text-sm flex items-center gap-1.5"
            >
              <School className="w-3.5 h-3.5 text-brand-blue" /> School Name
            </Label>
            <Input
              id="student-school"
              data-ocid="student.school_input"
              placeholder="Enter your school name"
              value={form.schoolName}
              onChange={(e) => setField("schoolName", e.target.value)}
              className={`rounded-xl h-12 ${errors.schoolName ? "border-destructive" : ""}`}
            />
            {errors.schoolName && (
              <p className="text-destructive text-xs">{errors.schoolName}</p>
            )}
          </div>

          {/* Standard */}
          <div className="space-y-1.5">
            <Label className="font-semibold text-sm flex items-center gap-1.5">
              <BookMarked className="w-3.5 h-3.5 text-brand-green" /> Standard /
              Class
            </Label>
            <Select
              value={form.standard}
              onValueChange={(v) => setField("standard", v)}
            >
              <SelectTrigger
                data-ocid="student.standard_select"
                className={`rounded-xl h-12 ${errors.standard ? "border-destructive" : ""}`}
              >
                <SelectValue placeholder="Select your class" />
              </SelectTrigger>
              <SelectContent>
                {STANDARDS.map((s) => (
                  <SelectItem key={s} value={s}>
                    {s}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            {errors.standard && (
              <p className="text-destructive text-xs">{errors.standard}</p>
            )}
          </div>

          {/* Email */}
          <div className="space-y-1.5">
            <Label
              htmlFor="student-email"
              className="font-semibold text-sm flex items-center gap-1.5"
            >
              <Mail className="w-3.5 h-3.5 text-brand-purple" /> Email ID
            </Label>
            <Input
              id="student-email"
              data-ocid="student.email_input"
              type="email"
              placeholder="your@email.com"
              value={form.email}
              onChange={(e) => setField("email", e.target.value)}
              className={`rounded-xl h-12 ${errors.email ? "border-destructive" : ""}`}
            />
            {errors.email && (
              <p className="text-destructive text-xs">{errors.email}</p>
            )}
          </div>

          {/* Mobile */}
          <div className="space-y-1.5">
            <Label
              htmlFor="student-mobile"
              className="font-semibold text-sm flex items-center gap-1.5"
            >
              <Phone className="w-3.5 h-3.5 text-brand-orange" /> Mobile Number
            </Label>
            <Input
              id="student-mobile"
              data-ocid="student.mobile_input"
              type="tel"
              placeholder="10-digit mobile number"
              value={form.mobileNumber}
              onChange={(e) =>
                setField(
                  "mobileNumber",
                  e.target.value.replace(/\D/g, "").slice(0, 10),
                )
              }
              className={`rounded-xl h-12 ${errors.mobileNumber ? "border-destructive" : ""}`}
            />
            {errors.mobileNumber && (
              <p className="text-destructive text-xs">{errors.mobileNumber}</p>
            )}
          </div>

          <Button
            data-ocid="student.send_otp_button"
            className="w-full h-13 rounded-2xl text-base font-bold text-white mt-2"
            style={{
              background:
                "linear-gradient(135deg, oklch(0.5 0.2 240), oklch(0.52 0.2 285))",
            }}
            onClick={handleSendOtp}
            disabled={isLoading}
          >
            {isLoading ? (
              <>
                <Loader2 className="mr-2 h-4 w-4 animate-spin" /> Sending OTP…
              </>
            ) : (
              "Send OTP →"
            )}
          </Button>
        </motion.div>
      </div>
    </div>
  );
}
